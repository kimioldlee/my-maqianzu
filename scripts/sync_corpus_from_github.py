#!/usr/bin/env python3
"""Refresh the desktop corpus from one verified GitHub main snapshot."""

import argparse
from contextlib import ExitStack
from datetime import datetime, timedelta, timezone
import fcntl
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from urllib.request import Request, urlopen


REMOTE = "https://github.com/kimioldlee/my-maqianzu.git"
ZHIHU_WORKFLOW = "https://github.com/kimioldlee/my-maqianzu/actions/workflows/daily-zhihu-sync.yml"
ZHIHU_RUNS_API = (
    "https://api.github.com/repos/kimioldlee/my-maqianzu/actions/workflows/"
    "daily-zhihu-sync.yml/runs?event=schedule&status=completed&per_page=1"
)
ZHIHU_MAX_RUN_AGE = timedelta(hours=36)
CHANNEL = Path("work/BedtimeNews-Transcripts/contents/ShuiQianXiaoXi")
EPISODES = Path("bedtime-transcript-index.json")
DIGEST = Path("references/research/17-full-corpus-digest.md")
ZHIHU = Path("work/ZhihuOfficial-Answers")
ANSWERS = ZHIHU / "zhihu-official-answer-index.json"
LIKES = Path("work/ZhihuLiked-Answers/records.jsonl")
ANSWER_URL = re.compile(r"https://www\.zhihu\.com/question/\d+/answer/(\d+)")
LIKE_TIME = re.compile(r"\d{4}-\d{2}-\d{2} \d{2}:\d{2}")
TARGETS = (
    CHANNEL,
    EPISODES,
    DIGEST,
    ZHIHU / "answers",
    ANSWERS,
    ZHIHU / "INDEX.md",
    ZHIHU / "zhihu-answers-raw.jsonl",
    ZHIHU / "zhihu-coverage-report.txt",
)


def read_json(path):
    with path.open(encoding="utf-8") as file:
        return json.load(file)


def check_zhihu_workflow(project):
    coverage = read_json(project / ANSWERS)["coverage"]
    latest = coverage["dateRange"]["latest"]
    request = Request(ZHIHU_RUNS_API, headers={"Accept": "application/vnd.github+json"})
    try:
        with urlopen(request, timeout=20) as reply:
            runs = json.load(reply)["workflow_runs"]
    except (OSError, ValueError, KeyError) as error:
        sys.exit(f"桌面语料已核对。知乎上游运行状态查询失败：{error}。{ZHIHU_WORKFLOW}")

    if not runs:
        sys.exit(f"知乎上游告警：未找到已完成的定时抓取。当前收录至 {latest}。{ZHIHU_WORKFLOW}")

    run = runs[0]
    completed = datetime.fromisoformat(run["updated_at"].replace("Z", "+00:00"))
    completed_local = completed.astimezone().strftime("%Y-%m-%d %H:%M %Z")
    report = f"最近一次定时抓取于 {completed_local} 完成，结果 {run['conclusion']}。当前收录至 {latest}。{run['html_url']}"
    if run["conclusion"] != "success":
        sys.exit(f"知乎上游告警：{report}")
    if datetime.now(timezone.utc) - completed > ZHIHU_MAX_RUN_AGE:
        sys.exit(f"知乎上游告警：超过 36 小时没有完成定时抓取。{report}")

    print(f"知乎上游正常：{report}")


def verify_snapshot(snapshot):
    episodes = read_json(snapshot / EPISODES)
    answers = read_json(snapshot / ANSWERS)
    documents = episodes["episodes"] + episodes["supplements"]
    if len(documents) < 700 or not answers["answers"]:
        raise ValueError("Upstream indexes contain too few corpus entries")

    for entries, directory in ((documents, CHANNEL), (answers["answers"], ZHIHU)):
        for entry in entries:
            relative = Path(entry["path"])
            if relative.is_absolute() or ".." in relative.parts:
                raise ValueError(f"Invalid index path: {relative}")
            if not (snapshot / directory / relative).is_file():
                raise ValueError(f"Indexed text is missing: {directory / relative}")

    episode = episodes["coverage"]["highestEpisodeNumber"]
    latest_answer = answers["coverage"]["dateRange"]["latest"]
    summary = f"Sleepy News #{episode} ({len(documents)} texts), Zhihu {len(answers['answers'])} answers through {latest_answer}"
    if (snapshot / LIKES).is_file():
        liked = set()
        with (snapshot / LIKES).open(encoding="utf-8") as file:
            for line in file:
                entry = json.loads(line)
                match = ANSWER_URL.fullmatch(entry["url"])
                if (not match or match[1] != entry["answerId"] or match[1] in liked or
                        not LIKE_TIME.fullmatch(entry["likedAt"]) or not entry["title"].strip() or
                        not entry["author"].strip() or not isinstance(entry["tags"], list) or
                        any(not isinstance(tag, str) for tag in entry["tags"])):
                    raise ValueError(f"Invalid Zhihu like record: {entry.get('url')}")
                liked.add(match[1])
        if not liked:
            raise ValueError("Upstream Zhihu likes index is empty")
        summary += f", {len(liked)} Zhihu liked answers"
    return summary


def sync(project, dry_run):
    state = project / ".corpus-sync"
    state.mkdir(exist_ok=True)
    cache = state / "upstream.git"
    git = ["/usr/bin/git", "--git-dir", str(cache)]
    record = state / "last-sync.json"

    with (state / "lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if not (cache / "HEAD").is_file():
            subprocess.run([*git, "init", "--bare", "--quiet"], check=True)
        subprocess.run(
            [*git, "fetch", "--quiet", "--depth=1", REMOTE, "refs/heads/main"],
            check=True,
            timeout=180,
        )
        commit = subprocess.check_output([*git, "rev-parse", "FETCH_HEAD"], text=True).strip()
        has_likes = subprocess.check_output([*git, "ls-tree", "-z", commit, "--", str(LIKES)])
        if has_likes and not has_likes.startswith((b"100644 blob ", b"100755 blob ")):
            raise ValueError("Upstream Zhihu likes index is not a regular file")
        targets = (*TARGETS, LIKES) if has_likes else TARGETS
        tree = subprocess.check_output([*git, "ls-tree", "-r", "-z", commit, "--", *map(str, targets)])
        if not tree or any(not entry.startswith((b"100644 ", b"100755 ")) for entry in tree.split(b"\0")[:-1]):
            raise ValueError("Upstream corpus contains unexpected file types")
        objects = subprocess.check_output(
            [*git, "rev-parse", *(f"{commit}:{target}" for target in targets)], text=True
        ).splitlines()
        current = dict(zip(targets, objects))
        previous = read_json(record)["objects"] if record.exists() else {}
        changed = [
            target for target, object_id in current.items()
            if object_id != previous.get(str(target)) or not (project / target).exists()
        ]
        if not changed:
            print(f"Corpus already current at {commit[:12]}")
            return

        with tempfile.TemporaryDirectory(prefix="staging-", dir=state) as temporary:
            staging = Path(temporary)
            snapshot = staging / "snapshot"
            snapshot.mkdir()
            archive = staging / "corpus.tar"
            subprocess.run([*git, "archive", "-o", str(archive), commit, *map(str, targets)], check=True)
            subprocess.run(["/usr/bin/tar", "-xf", str(archive), "-C", str(snapshot)], check=True)
            summary = verify_snapshot(snapshot)
            if dry_run:
                print(f"Validated {commit[:12]}: {summary}")
                return

            stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
            backup = state / "backups" / stamp
            pending = staging / "last-sync.json"
            pending.write_text(json.dumps({
                "commit": commit,
                "objects": {str(target): object_id for target, object_id in current.items()},
            }, indent=2) + "\n", encoding="utf-8")

            with ExitStack() as rollback:
                for target in changed:
                    source = snapshot / target
                    destination = project / target
                    destination.parent.mkdir(parents=True, exist_ok=True)
                    if destination.exists() or destination.is_symlink():
                        saved = backup / target
                        saved.parent.mkdir(parents=True, exist_ok=True)
                        destination.rename(saved)
                        rollback.callback(saved.rename, destination)
                    source.rename(destination)
                    rollback.callback(destination.rename, source)
                pending.replace(record)
                rollback.pop_all()

            backup_note = f"; backup: {backup}" if backup.exists() else ""
            print(f"Synced {commit[:12]}: {summary}{backup_note}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="Fetch and validate without replacing corpus files")
    parser.add_argument("--project-root", type=Path, default=Path(__file__).resolve().parents[1])
    args = parser.parse_args()
    project = args.project_root.resolve(strict=True)
    sync(project, args.dry_run)
    if not args.dry_run:
        check_zhihu_workflow(project)

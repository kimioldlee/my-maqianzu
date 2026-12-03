"""在已登录浏览器会话内扫描「马前卒official」全部知乎回答（含正文 HTML）。

用法：python zhihu_fetch_all.py [排序方式...，默认 created voteups]
示例：python zhihu_fetch_all.py created voteups

输出：
  zhihu-answers-raw.jsonl        按回答 ID 去重后的语料
  zhihu-coverage-report.txt      覆盖报告（接口总量、落库数、缺口、年分布）

扫描说明：知乎 members/answers 接口忽略 limit，一次会返回 30 到 39 条；如果跟随
响应里的 paging.next 前进，偏移量会按实际返回条数跳，与下一次请求的窗口错开，
表现为大量重复、同时有一部分回答永远取不到。本版改为自己按 limit 递增 offset
硬扫描：每次 offset += 20，服务端返回的窗口必然覆盖这一段，重复的多但不会漏。

收尾说明：扫到空页即视为到达末尾（原先把空页当异常，会在末尾误报中止）。
多排序跑完后再整体复扫，直到条数不再增长，最后对比接口 totals 报出缺口。

通道说明：页面内 fetch 连续打分页接口容易被判为异常流量，返回不带 CORS 头的响应，
浏览器统一报 TypeError: Failed to fetch。本版每页都用文档级导航直接打开接口地址，
请求头由 Chrome 自动补齐，不受 CORS 约束，状态码从 response.status 如实读取。
"""
import json
import os
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent
DATA_ROOT = Path(os.environ.get("ZHIHU_DATA_ROOT", ROOT)).resolve()
PROFILE = ROOT / "zhihu-session"
CHROME = r"C:/Program Files/Google/Chrome/Application/chrome.exe"
OUT = DATA_ROOT / "zhihu-answers-raw.jsonl"
REPORT = DATA_ROOT / "zhihu-coverage-report.txt"

PAGE_LIMIT = 20
MAX_OFFSET = 5000
SLEEP_BETWEEN_PAGES = 2.5
RETRY_WAITS = (8, 20, 45, 90)
MAX_ATTEMPTS = 5
STOP_AFTER_EMPTY = 2
MAX_PASSES = 3
RISK_MARKERS = ("unhuman", "need_login", "请登录", "网络环境存在风险", "安全验证")

INCLUDE = ("data%5B*%5D.is_normal%2Cadmin_closed_comment%2Creward_info%2Cis_collapsed%2C"
           "annotation_action%2Cannotation_detail%2Ccollapse_reason%2Cis_sticky%2Ccollapsed_by%2C"
           "suggest_edit%2Ccomment_count%2Ccan_comment%2Ccontent%2Ceditable_content%2Cvoteup_count%2C"
           "reshipment_settings%2Ccomment_permission%2Ccreated_time%2Cupdated_time%2C"
           "review_info%2Crelevant_info%2Cquestion.excerpt%2Crelationship.is_author%2C"
           "is_author%2Cvoting%2Cis_thanked%2Cis_nothelp%2Cis_labeled%2Cis_recognized%2C"
           "paid_info%2Cpaid_info_content%2Cauthor.badge%5B%3F(type%3Dbest_answerer)%5D.topics")

API = ("https://www.zhihu.com/api/v4/members/shui-qian-xiao-xi/answers"
       f"?include={INCLUDE}&offset={{offset}}&limit={{limit}}&sort_by={{sort}}")


def warm_up(page) -> None:
    """让浏览器落到知乎域内，确保 Cookie 随后续请求一起发送。"""
    for url in ("https://www.zhihu.com/people/shui-qian-xiao-xi/answers",
                "https://www.zhihu.com/"):
        for attempt in range(2):
            try:
                page.goto(url, wait_until="domcontentloaded", timeout=60000)
                page.wait_for_timeout(2000)
                return
            except Exception as exc:  # noqa: BLE001
                print(f"打开 {url} 失败（第 {attempt + 1} 次）：{exc.__class__.__name__}", flush=True)
                page.wait_for_timeout(1500)
    print("落地页均未成功，仍尝试直接打开接口。", flush=True)


def looks_like_risk(body: str) -> bool:
    low = (body or "").lower()
    return any(marker.lower() in low for marker in RISK_MARKERS)


def save(records: dict) -> None:
    """原子写盘：先写 .tmp 再替换，避免中途崩溃留下半个文件。"""
    temp_out = OUT.with_suffix(OUT.suffix + ".tmp")
    with temp_out.open("w", encoding="utf-8", newline="\n") as fh:
        for rec in records.values():
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
    temp_out.replace(OUT)


def fetch_page(page, url: str, attempts: int = MAX_ATTEMPTS) -> dict:
    """用文档级导航打开接口地址并解析 JSON。"""
    last_error = "未知错误"
    for i in range(attempts):
        if i:
            wait = RETRY_WAITS[min(i - 1, len(RETRY_WAITS) - 1)]
            print(f"    第 {i + 1} 次尝试，等待 {wait} 秒后重试", flush=True)
            page.wait_for_timeout(int(wait * 1000))
        try:
            resp = page.goto(url, wait_until="domcontentloaded", timeout=60000)
        except Exception as exc:  # noqa: BLE001
            last_error = f"{exc.__class__.__name__}: {str(exc).splitlines()[0]}"
            print(f"    导航异常：{last_error}", flush=True)
            continue

        status = resp.status if resp is not None else -1
        try:
            body = page.evaluate("() => document.body ? document.body.innerText : ''") or ""
        except Exception:  # noqa: BLE001
            body = ""

        if status == 200:
            try:
                data = json.loads(body)
            except Exception:  # noqa: BLE001
                last_error = "返回不是合法 JSON"
                print(f"    {last_error}，准备重试", flush=True)
                continue
            if data.get("error"):
                last_error = f"接口返回错误 {data.get('error')}"
                print(f"    {last_error}，准备重试", flush=True)
                continue
            return data

        last_error = f"HTTP {status}"
        print(f"    请求返回 {status}（响应体 {len(body)} 字节）", flush=True)
        if status in (401, 403, 429) or looks_like_risk(body):
            raise RuntimeError(
                f"知乎拒绝请求：{last_error}，疑似触发风控或登录态失效。"
                "请重跑 python zhihu_login.py 过掉验证，或隔一段时间再跑；"
                "已采集的数据已保存，重跑会从现有进度继续。"
            )

    raise RuntimeError(f"连续 {attempts} 次失败（{last_error}）；已采集的数据已保存。")


def to_record(it: dict) -> dict:
    q = it.get("question") or {}
    return {
        "id": str(it.get("id")),
        "question_id": q.get("id"),
        "question_title": q.get("title"),
        "question_excerpt": (q.get("excerpt") or "")[:500],
        "created_time": it.get("created_time"),
        "updated_time": it.get("updated_time"),
        "voteup_count": it.get("voteup_count"),
        "comment_count": it.get("comment_count"),
        "excerpt": it.get("excerpt"),
        "content_html": it.get("content"),
        "url": f"https://www.zhihu.com/question/{q.get('id')}/answer/{it.get('id')}",
    }


def load_existing() -> dict:
    records = {}
    if OUT.exists():
        for line in OUT.read_text(encoding="utf-8").splitlines():
            if line.strip():
                try:
                    rec = json.loads(line)
                    records[str(rec["id"])] = rec
                except Exception:
                    pass
    return records


def scan_sort(page, sort_by: str, records: dict, limit: int = PAGE_LIMIT) -> tuple:
    """按 offset 硬扫描一种排序，返回 (added, total, pages)。"""
    offset = 0
    added = 0
    pages = 0
    empty_streak = 0
    total = None

    while offset < MAX_OFFSET:
        url = API.format(offset=offset, limit=limit, sort=sort_by)
        data = fetch_page(page, url)
        paging = data.get("paging") or {}
        if total is None and paging.get("totals"):
            total = paging.get("totals")
            print(f"[{sort_by}] 接口总量：{total}", flush=True)

        items = data.get("data") or []
        if not items:
            empty_streak += 1
            if empty_streak >= STOP_AFTER_EMPTY or paging.get("is_end"):
                print(f"[{sort_by}] offset={offset} 连续空页，扫描结束。", flush=True)
                break
            offset += limit
            continue
        empty_streak = 0

        page_added = 0
        for it in items:
            if not it or not it.get("id"):
                continue
            rec = to_record(it)
            key = rec["id"]
            if key not in records:
                page_added += 1
                records[key] = rec
            elif records[key] != rec:
                records[key] = rec
        if page_added:
            added += page_added
            save(records)

        pages += 1
        print(f"[{sort_by}] offset={offset} 本页 {len(items)}，新增 {page_added}，"
              f"累计去重 {len(records)}", flush=True)

        offset += limit
        if total and offset >= total + limit:
            print(f"[{sort_by}] 已扫过接口总量，扫描结束。", flush=True)
            break
        time.sleep(SLEEP_BETWEEN_PAGES)

    return added, total, pages


def write_report(records: dict, totals: dict, passes: int) -> None:
    years = {}
    for rec in records.values():
        ts = rec.get("created_time")
        if isinstance(ts, (int, float)):
            year = time.strftime("%Y", time.localtime(ts))
            years[year] = years.get(year, 0) + 1

    total_seen = max([t for t in totals.values() if t] or [0])
    gap = total_seen - len(records) if total_seen else 0
    lines = [
        "知乎语料覆盖报告",
        "生成时间：" + time.strftime("%Y-%m-%d %H:%M:%S"),
        "扫描轮数：" + str(passes),
        "落库条数：" + str(len(records)),
    ]
    for sort_by, total in totals.items():
        lines.append(f"接口总量（{sort_by}）：" + str(total))
    if total_seen:
        lines.append(f"缺口：{gap} 条")
        lines.append(
            "缺口说明：接口 totals 会把问题被删除、回答被折叠、仅自己可见等"
            "对象计入总数但不返回内容，因此落库数通常小于 totals。"
            "若换排序复扫后该缺口保持不变，即可视为已取到全部可用回答。"
        )
    if years:
        span = "、".join(f"{y} 年 {years[y]} 篇" for y in sorted(years))
        lines.append("年分布：" + span)
        latest = max(records.values(), key=lambda r: r.get("created_time") or 0)
        lines.append("最新一条："
                     + time.strftime("%Y-%m-%d", time.localtime(latest.get("created_time") or 0)))

    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines), flush=True)


def main() -> None:
    DATA_ROOT.mkdir(parents=True, exist_ok=True)
    sorts = sys.argv[1:] or ["created", "voteups"]

    records = load_existing()
    print(f"已有 {len(records)} 条，检查新增和更新。", flush=True)

    totals = {}
    passes = 0
    with sync_playwright() as p:
        kwargs = {"user_data_dir": str(PROFILE), "headless": False,
                  "args": ["--disable-blink-features=AutomationControlled"], "no_viewport": True}
        if Path(CHROME).exists():
            kwargs["executable_path"] = CHROME
        ctx = p.chromium.launch_persistent_context(**kwargs)
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        try:
            warm_up(page)
            print(f"当前落地页：{page.url}", flush=True)

            cookies = {c["name"]: c["value"] for c in ctx.cookies()}
            if not cookies.get("z_c0"):
                print("未检测到 z_c0 登录 Cookie，请先运行 zhihu_login.py 再重试。", flush=True)
                return

            while passes < MAX_PASSES:
                passes += 1
                before = len(records)
                print(f"===== 第 {passes} 轮扫描 =====", flush=True)
                for sort_by in sorts:
                    print(f"--- 排序 {sort_by} ---", flush=True)
                    added, total, pages = scan_sort(page, sort_by, records)
                    if total:
                        totals[sort_by] = total
                    print(f"[{sort_by}] 本排序扫描 {pages} 页，新增 {added} 条", flush=True)
                save(records)
                if len(records) == before:
                    print(f"本轮无新增，第 {passes} 轮后停止。", flush=True)
                    break
        except RuntimeError as exc:
            print(f"扫描中止：{exc}", flush=True)
        finally:
            try:
                ctx.close()
            except Exception:  # noqa: BLE001
                pass

    save(records)
    print(f"完成：共 {len(records)} 条 -> {OUT}", flush=True)
    write_report(records, totals, passes)


if __name__ == "__main__":
    main()

// Injected into the isolated world only on an explicit toolbar click.
export async function readSCU() {
  if (location.origin !== "https://acm.scu.edu.cn" || !/^\/teach(?:\/|$)/.test(location.pathname))
    throw Error("请在川大教学站打开一道题。");
  const shown = el => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden";
  const text = el => (el.innerText ?? el.textContent).trim();
  const active = el => /(?:^|[-_\s])(active|selected|current|checked|this)(?:$|[-_\s])/i.test(el.className)
    || el.matches('[aria-selected=true],[aria-current=true]');
  function documents(doc) {
    return [doc, ...Array.from(doc.querySelectorAll("iframe,frame")).filter(shown)
      .flatMap(f => f.contentDocument?.body ? documents(f.contentDocument) : [])];
  }
  function scan() {
    const docs = documents(document);
    const list = docs.flatMap(doc => Array.from(doc.body.querySelectorAll("*")).filter(shown));
    const leaves = list.filter(el => !el.children.length || [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
    const exams = new Set(), chosen = new Set(), cards = new Map();
    for (const el of leaves) {
      const s = text(el);
      const exam = s.match(/^(?:考试|练习|作业)\s*[:：]\s*(\d+)$/);
      if (exam) {
        exams.add(exam[1]);
        if (active(el) || active(el.parentElement)) chosen.add(exam[1]);
      }
      if (!/^\d{1,5}\s*[.．、]/.test(s)) continue;
      for (let card = el; card && card !== el.ownerDocument.body; card = card.parentElement) {
        const m = text(card).match(/^(\d{1,5})\s*[.．、]\s*([\s\S]{1,120}?)\s*得分\s*[:：][\d.\s/]+$/);
        if (!m || m[2].includes("得分")) continue;
        const [r,g,b] = getComputedStyle(card).backgroundColor.match(/\d+/g)?.map(Number) || [];
        if (active(card) || (b > 145 && b-r > 60 && b > g))
          cards.set(m[1], m[2].replace(/\s+/g," ").trim());
      }
    }
    const ids = chosen.size ? chosen : exams;
    if (ids.size !== 1 || cards.size !== 1)
      throw Error("未能唯一识别考试编号或蓝色选中题目。请关闭多余的考试标签，等待题面加载后重试。");
    const [[number,title]] = cards;
    const headings = leaves.filter(el => /^(?:样例|示例|输入输出样例)\s*[:：]?$/.test(text(el)));
    if (headings.length !== 1) throw Error("找不到唯一的样例区域，请确认题面已加载。");
    const h = headings[0], doc = h.ownerDocument;
    const tests = [];
    let pending = null, label = null;
    for (const el of list) {
      if (el.ownerDocument !== doc || !(h.compareDocumentPosition(el) & 4) || h.contains(el)) continue;
      if (el.parentElement.closest("pre,code,textarea")) continue;
      const s = text(el);
      if (/^(提示|说明|样例解释|样例说明|数据范围|来源|备注)[:：]?$/.test(s)) break;
      const m = s.match(/^(?:样例\s*\d*\s*)?(输入|输出)(?:样例)?\s*#?\d*\s*[:：]?$/);
      if (!el.matches("pre,code,textarea") && m) { label = m[1]; continue; }
      if (!label || el.matches("textarea:not([readonly])")) continue;
      const block = el.matches("pre,code,textarea,.sample-data,.sample-content,.sample-text") ||
        (el.matches("div,p,span") && /^pre/.test(getComputedStyle(el).whiteSpace));
      if (!block) continue;
      if (!el.matches("pre,code,textarea") && el.querySelector("pre,code,textarea")) continue;
      const data = (el.value ?? el.innerText ?? el.textContent).replace(/\r\n?/g,"\n");
      if (!data || data.length > 200000) throw Error("样例为空或过长。");
      const value = data.endsWith("\n") ? data : data+"\n";
      if (label === "输入" && pending === null) pending = value;
      else if (label === "输出" && pending !== null) {
        tests.push({input:pending,output:value});
        pending = null;
      } else throw Error("样例输入和输出顺序不匹配。");
      label = null;
    }
    if (!tests.length || pending !== null || label) throw Error("未识别到完整的样例输入和输出。");
    return {exam:[...ids][0],number,title,tests};
  }
  try {
    const result = scan();
    await new Promise(resolve => setTimeout(resolve,350));
    if (JSON.stringify(result) !== JSON.stringify(scan())) throw Error("题目正在切换，请加载完毕后重试。");
    return result;
  } catch (e) { return {failure:e.message}; }
}

export function makeTask({exam,number,title,tests}) {
  return {
    name: Number(number)+".c", group: "SCU - "+exam+" · "+title,
    url: `https://acm.scu.edu.cn/teach/#scu-${exam}-${number}`,
    interactive:false, memoryLimit:256, timeLimit:2000, tests,
    testType:"single",input:{type:"stdin"},output:{type:"stdout"},
    languages:{java:{mainClass:"Main",taskClass:"Main"}},
    batch:{id:crypto.randomUUID(),size:1}
  };
}

const busy = new Set();
export async function importSCU(tabId) {
  if (busy.has(tabId)) return;
  busy.add(tabId);
  let ok = false, message;
  try {
    const [{result,error}] = await chrome.scripting.executeScript({target:{tabId},func:readSCU});
    if (result?.failure) throw Error(result.failure);
    if (!result) throw Error(error?.message || "未识别题目或样例，请确认题面已加载。");
    const task = makeTask(result);
    const response = await fetch("http://localhost:27121/", {
      method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(task),
      redirect:"error",credentials:"omit",signal:AbortSignal.timeout(10000)
    });
    if (!response.ok) throw Error("CPH-NG 返回 HTTP "+response.status);
    ok = true;
    message = task.name+" · "+result.title+" · 已发送 "+task.tests.length+" 组样例";
  } catch (e) {
    message = /fetch|timeout|aborted/i.test(e.message) ? "未收到 CPH-NG 确认，请检查 VS Code 工作区和 27121 端口。" : e.message;
  } finally { busy.delete(tabId); }
  await chrome.action.setTitle({tabId,title:message});
  if (!ok) await chrome.action.setBadgeBackgroundColor({tabId,color:"#bd332b"});
  await chrome.action.setBadgeText({tabId,text:ok?"":"!"});
  if (!ok) await chrome.scripting.executeScript({target:{tabId},func:msg=>alert("川大抓题\n"+msg),args:[message]});
}

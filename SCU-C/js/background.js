import {importSCU} from './scu.js';
chrome.action.setBadgeText({text:''});
chrome.action.onClicked.addListener(tab=>{
  if (/^https:\/\/acm\.scu\.edu\.cn\/teach(?:[/?#]|$)/.test(tab.url)) return importSCU(tab.id);
});

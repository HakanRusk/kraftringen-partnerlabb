import fs from 'node:fs';
import {JSDOM} from 'jsdom';

export function boot(storage=[]) {
  const dom=new JSDOM(fs.readFileSync('dist/index.html','utf8'),{
    url:'https://portal.example/',runScripts:'outside-only'
  });
  const w=dom.window,d=w.document;
  w.scrollTo=()=>{};
  w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.matchMedia=()=>({matches:false,addEventListener(){}});
  w.confirm=()=>true;
  w.structuredClone=structuredClone;
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
  w.HTMLDialogElement.prototype.close=function(){this.open=false;};
  for(const [key,value] of storage)w.localStorage.setItem(key,value);
  const modules=['partner-setup','app','partner-crm','commercial','product-facts','partner',
    'partner-commission','product-catalog','partner-orders','prototype-users','customer-services',
    'internal-sales','commission-model-admin','shared-commission-engine','commerce','commerce-ui'];
  for(const name of modules)w.eval(fs.readFileSync('dist/'+name+'.js','utf8'));
  d.dispatchEvent(new w.Event('DOMContentLoaded'));
  return {dom,w,d,P:w.Portal};
}

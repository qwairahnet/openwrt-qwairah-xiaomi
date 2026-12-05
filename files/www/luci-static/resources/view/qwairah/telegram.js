'use strict';
'require view';'require fs';'require ui';

function parseConf(t){
  var c={BOT_TOKEN:'7905762136:AAF1BeNXsjLnvOcxdv7e9PHK_CRoy06qBVE',CHAT_ID:'1017548476',NODE_NAME:'قويره'};
  (t||'').split(/\r?\n/).forEach(function(l){
    var m=l.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
    if(m)c[m[1]]=m[2];
  });
  return c;
}

function buildConf(tokInp, chatInp, nodeInp){
  var tok=(tokInp.value||'').trim();
  var cid=(chatInp.value||'').trim();
  var nod=(nodeInp.value||'').trim()||'قويره';
  return 'BOT_TOKEN="'+tok+'"\nCHAT_ID="'+cid+'"\nNODE_NAME="'+nod+'"\n';
}

function runNotifyTest(out){
  return fs.exec('/usr/bin/qwairah-tg-notify.sh',['test']).catch(function(){
    return fs.exec('/bin/sh',['/usr/bin/qwairah-tg-notify.sh','test']);
  }).then(function(r){
    var res=(((r&&r.stdout)||'')+((r&&r.stderr)||'')).trim();
    if(res.indexOf('"ok":true')!==-1){
      out.textContent='تم إرسال التقرير إلى البوت بنجاح.';
      ui.addNotification(null,E('p','تم إرسال التقرير إلى البوت بنجاح.'),'info');
    } else {
      out.textContent=res||(r&&r.code===0?'تم إرسال التقرير إلى البوت.':'تعذر الإرسال (رمز الخروج: '+(r?r.code:'?')+')');
    }
  });
}

return view.extend({
  load:function(){
    return fs.read('/etc/qwairah_tg.conf').catch(function(){
      return 'BOT_TOKEN="7905762136:AAF1BeNXsjLnvOcxdv7e9PHK_CRoy06qBVE"\nCHAT_ID="1017548476"\nNODE_NAME="قويره"\n';
    });
  },
  render:function(txt){
    var c=parseConf(txt);
    var tokInp=E('input',{id:'qw-tg-token',type:'text',dir:'ltr',value:c.BOT_TOKEN||'',style:'width:100%;font-family:monospace;'});
    var chatInp=E('input',{id:'qw-tg-chatid',type:'text',dir:'ltr',value:c.CHAT_ID||'',style:'width:100%;font-family:monospace;'});
    var nodeInp=E('input',{id:'qw-tg-node',type:'text',dir:'rtl',value:c.NODE_NAME||'قويره',style:'width:100%;'});
    var out=E('pre',{id:'qw-tg-out'},'احفظ الإعدادات ثم اضغط إرسال التقرير.');

    var saveB=E('button',{class:'btn cbi-button-save',click:function(){
      return fs.write('/etc/qwairah_tg.conf',buildConf(tokInp,chatInp,nodeInp)).then(function(){
        out.textContent='تم حفظ المعلومات بنجاح.';
        ui.addNotification(null,E('p','تم حفظ المعلومات بنجاح.'),'info');
      });
    }},'حفظ المعلومات');

    var testB=E('button',{class:'btn cbi-button-apply',style:'margin-right:8px;',click:function(){
      return fs.write('/etc/qwairah_tg.conf',buildConf(tokInp,chatInp,nodeInp)).then(function(){
        out.textContent='جاري إرسال التقرير...';
        return runNotifyTest(out);
      });
    }},'إرسال التقرير');

    return E('div',{class:'cbi-map',dir:'rtl'},[
      E('h2',{},'إعدادات بوت التيليجرام'),
      E('div',{class:'cbi-section'},[
        E('div',{class:'cbi-value'},[E('label',{class:'cbi-value-title'},'توكن البوت'),E('div',{class:'cbi-value-field'},tokInp)]),
        E('div',{class:'cbi-value'},[E('label',{class:'cbi-value-title'},'آي دي التيليجرام'),E('div',{class:'cbi-value-field'},chatInp)]),
        E('div',{class:'cbi-value'},[E('label',{class:'cbi-value-title'},'اسم المودم'),E('div',{class:'cbi-value-field'},nodeInp)]),
        E('p',{style:'margin-top:12px;'},[saveB,testB]),
        out
      ])
    ]);
  },
  handleSaveApply:null,handleSave:null,handleReset:null
});

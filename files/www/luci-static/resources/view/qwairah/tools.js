'use strict';
'require view';'require fs';'require ui';
return view.extend({
  render:function(){
    var inp=E('input',{id:'qw-host',type:'text',value:'1.1.1.3',placeholder:'1.1.1.3'});
    var out=E('pre',{id:'qw-tools-out'},_('اختر Ping أو Local Speed.'));
    var pBtn=E('button',{class:'btn cbi-button-apply',click:function(){
      var h=(inp.value||'1.1.1.3').trim().replace(/[^a-zA-Z0-9.-]/g,'')||'1.1.1.3';
      out.textContent='جاري البينج إلى '+h+'...';
      return fs.exec('/bin/ping',['-c','4','-W','2',h]).then(function(r){out.textContent=((r.stdout||'')+(r.stderr||'')).trim()||'تم.';}).catch(function(e){ui.addNotification(null,E('p',e.message));});
    }},_('Ping (4x)'));
    var sBtn=E('button',{class:'btn cbi-button-action',style:'margin-left:8px;',click:function(){
      out.textContent='جاري قياس السرعة المحلية...';
      var t0=performance.now();
      return fetch('/luci-static/resources/ui.js?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.blob();}).then(function(b){
        var sec=Math.max((performance.now()-t0)/1000,0.001);
        out.textContent='الحجم: '+(b.size/(1024*1024)).toFixed(3)+' MB\nالزمن: '+sec.toFixed(3)+' s\nالسرعة: '+(b.size/(1024*1024)/sec).toFixed(2)+' MB/s';
      });
    }},_('Local Speed'));
    return E('div',{class:'cbi-map'},[E('h2',{},_('QWAIRAH Ping & Speed')),E('div',{class:'cbi-section'},[E('div',{class:'cbi-value'},[E('label',{class:'cbi-value-title'},_('Target Host')),E('div',{class:'cbi-value-field'},inp)]),E('p',{},[pBtn,sBtn]),out])]);
  },
  handleSaveApply:null,handleSave:null,handleReset:null
});

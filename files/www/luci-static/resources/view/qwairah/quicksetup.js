'use strict';
'require view';'require form';'require uci';'require fs';

function portLabel(n){
  if(n==='lan1')return 'منفذ LAN 1';
  if(n==='lan2')return 'منفذ LAN 2';
  if(n==='wan')return 'منفذ WAN';
  if(n==='br-lan')return 'جسر الشبكة المحلية (br-lan)';
  return n;
}

function cableDesc(s,st){
  var n=parseInt(s,10);
  if(st==='down'||isNaN(n)||n<=0){
    return (st==='up')?'مرتبط (سرعة غير محددة — احتمال عطل كابل/منفذ)':'غير مرتبط / مفصول (بدون كابل)';
  }
  if(n>=1000)return 'كابل 1 جيجابت/ث ('+n+' Mbps) — سليم';
  if(n>=100)return 'كابل 100 ميجابت/ث ('+n+' Mbps)';
  return 'كابل 10 ميجابت/ث ('+n+' Mbps) — تحذير: سرعة ضعيفة';
}

return view.extend({
  load:function(){
    return Promise.all([
      uci.load('system'),
      fs.read('/proc/meminfo').catch(function(){return '';}),
      fs.read('/tmp/sysinfo/model').catch(function(){return 'Xiaomi MiWiFi Mini';}),
      fs.list('/sys/class/net').catch(function(){return [];})
    ]);
  },
  render:function(d){
    var m=d[1]||'',mdl=(d[2]||'Xiaomi MiWiFi Mini').trim(),t=0,a=0,f=0;
    m.split(/\r?\n/).forEach(function(l){var x;if((x=l.match(/^MemTotal:\s+(\d+)\s+kB/)))t=+x[1];if((x=l.match(/^MemAvailable:\s+(\d+)\s+kB/)))a=+x[1];if((x=l.match(/^MemFree:\s+(\d+)\s+kB/)))f=+x[1];});
    var banner=E('div',{style:'margin-bottom:12px;padding:10px 14px;background:#022c22;border:1px solid #eab308;border-radius:8px;color:#fef08a;font-weight:bold;'},'QWAIRAH قويره — الموديل: '+mdl+' | المعمارية: MT7620 (2 LAN + 1 WAN)');
    var ramPre=E('pre',{id:'qw-ram-box',style:'direction:rtl;text-align:right;unicode-bidi:plaintext;'},'الإجمالي: '+(t/1024).toFixed(2)+' MiB | المستخدم: '+Math.max(0,(t-a)/1024).toFixed(2)+' MiB ('+(t?(((t-a)/t)*100).toFixed(1):'0.0')+'%) | المتاح: '+(a/1024).toFixed(2)+' MiB (Free: '+(f/1024).toFixed(2)+' MiB)');
    var portPre=E('pre',{id:'qw-ports-box',style:'direction:rtl;text-align:right;unicode-bidi:plaintext;'},'جاري فحص منافذ LAN و WAN والكوابل...');

    var map=new form.Map('system',_('QWAIRAH Quick Setup'));
    var sec=map.section(form.TypedSection,'system',_('Node Settings'));sec.anonymous=true;sec.addremove=false;
    sec.option(form.Value,'hostname',_('Hostname')).datatype='hostname';
    sec.option(form.Value,'zonename',_('Timezone')).placeholder='Asia/Aden';
    sec.option(form.Value,'timezone',_('TZ String')).placeholder='<+03>-3';

    var present={};
    (d[3]||[]).forEach(function(it){if(it&&it.name)present[it.name]=true;});
    var portsList=['lan1','lan2','wan','br-lan'];

    return map.render().then(function(el){
      el.insertBefore(banner,el.firstChild);
      el.appendChild(E('div',{class:'cbi-section',style:'direction:rtl;text-align:right;'},[E('h3',{},'منافذ LAN و WAN وسرعة الكابل'),portPre]));
      el.appendChild(E('div',{class:'cbi-section',style:'direction:rtl;text-align:right;'},[E('h3',{},'RAM Status'),ramPre]));
      Promise.all(portsList.map(function(n){
        if(!present[n])return Promise.resolve('⚪ '+portLabel(n)+' ['+n+']: غير متوفر');
        return Promise.all([
          fs.read('/sys/class/net/'+n+'/operstate').catch(function(){return 'unknown';}),
          fs.read('/sys/class/net/'+n+'/speed').catch(function(){return '';}),
          fs.read('/sys/class/net/'+n+'/duplex').catch(function(){return '';})
        ]).then(function(v){
          var st=(v[0]||'unknown').trim(),sp=(v[1]||'').trim(),dp=(v[2]||'').trim();
          return (st==='up'?'🟢':'🔴')+' '+portLabel(n)+' ['+n+']: الحالة = '+st+' | الكابل = '+cableDesc(sp,st)+(dp&&st==='up'?' | '+dp:'');
        });
      })).then(function(lines){portPre.textContent=lines.join('\n');});
      return el;
    });
  }
});

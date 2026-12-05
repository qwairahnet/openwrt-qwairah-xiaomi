f = SimpleForm("qwairah_tg", translate("QWAIRAH Telegram Bot"))
f.reset = false
f.submit = translate("Save")
t = f:field(TextValue, "conf", translate("Config (/etc/qwairah_tg.conf)"))
t.rows = 6
function t.cfgvalue()
	return nixio.fs.readfile("/etc/qwairah_tg.conf") or 'BOT_TOKEN="7905762136:AAF1BeNXsjLnvOcxdv7e9PHK_CRoy06qBVE"\nCHAT_ID="1017548476"\nNODE_NAME="قويره"\n'
end
function t.write(self, section, value)
	nixio.fs.writefile("/etc/qwairah_tg.conf", (value or ""):gsub("\r\n", "\n"))
end
return f

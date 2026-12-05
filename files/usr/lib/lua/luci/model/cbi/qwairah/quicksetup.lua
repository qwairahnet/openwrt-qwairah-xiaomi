m = Map("system", translate("QWAIRAH Quick Setup — Xiaomi MiWiFi Mini"))
s = m:section(TypedSection, "system", translate("Node Settings"))
s.anonymous = true
s.addremove = false
s:option(Value, "hostname", translate("Hostname"))
s:option(Value, "zonename", translate("Timezone"))
s:option(Value, "timezone", translate("TZ String"))
return m

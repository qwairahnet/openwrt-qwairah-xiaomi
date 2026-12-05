#!/bin/sh
CONF="/etc/qwairah_tg.conf"
STATE_DIR="/tmp/qwairah_mon"
[ -f "$CONF" ] && . "$CONF"
[ -z "$BOT_TOKEN" ] || [ -z "$CHAT_ID" ] && exit 1
mkdir -p "$STATE_DIR"

MODE="${1:-boot}"
DETAIL="${2:-}"
RAW_NODE="${NODE_NAME:-$(uci -q get system.@system[0].hostname || echo قويره)}"
MODEM_NAME=$(printf '%s' "$RAW_NODE" | sed 's/QWAIRAH/قويره/g')
MODEM_IP="$(ip -4 addr show br-lan 2>/dev/null | awk '/inet / {print $2}' | cut -d/ -f1 | head -n1)"
[ -z "$MODEM_IP" ] && MODEM_IP="$(uci -q get network.lan.ipaddr || echo '192.168.1.1')"

UP_SEC=$(awk '{print int($1)}' /proc/uptime 2>/dev/null || echo 0)
UPTIME_STR="$((UP_SEC / 3600)) ساعة و $(((UP_SEC % 3600) / 60)) دقيقة"
P_AVG=$(ping -c 3 -W 2 1.1.1.3 2>/dev/null | awk -F/ '/round-trip|rtt/ {print $5}' | sed 's/[^0-9.]//g' | head -n1)

PORTS=""
for n in lan1 lan2 wan; do
  d="/sys/class/net/$n"
  [ -d "$d" ] || continue
  st=$(cat "$d/operstate" 2>/dev/null || echo "down")
  sp=$(cat "$d/speed" 2>/dev/null)
  if [ -n "$sp" ] && [ "$sp" -gt 0 ] 2>/dev/null && [ "$st" = "up" ]; then
    PORTS="${PORTS}${n}:${st}(${sp}Mb) "
  else
    PORTS="${PORTS}${n}:${st} "
  fi
done
PORTS=$(printf '%s' "$PORTS" | sed 's/[[:space:]]*$//')

case "$MODE" in
  shutdown)
    MSG=$(printf '🔴 تنبيه إطفاء / إعادة تشغيل — شبكة قـويــره نت\n📡 المودم: %s\n🌐 الآيبي: %s' "$MODEM_NAME" "$MODEM_IP")
    TOUT=6
    ;;
  net_down)
    MSG=$(printf '🔴 تنبيه انقطاع الإنترنت — شبكة قـويــره نت\n📡 المودم: %s\n🌐 الآيبي: %s\n⚠️ السبب: %s\n⏱️ مدة التشغيل: %s' "$MODEM_NAME" "$MODEM_IP" "${DETAIL:-فحص 1.1.1.3}" "$UPTIME_STR")
    TOUT=8
    ;;
  *)
    MSG=$(printf '🟢 تقرير العقدة (%s) — شبكة قـويــره نت\n📡 المودم: %s\n🌐 الآيبي: %s\n⏱️ مدة التشغيل: %s\n📶 البينج (1.1.1.3): %s ms\n🔌 المنافذ (2 LAN + WAN): %s' "$MODE" "$MODEM_NAME" "$MODEM_IP" "$UPTIME_STR" "${P_AVG:-انتهت المهلة}" "${PORTS:-لا يوجد}")
    TOUT=15
    ;;
esac

if command -v curl >/dev/null 2>&1; then
  curl -sSk --max-time "$TOUT" -X POST "https://api.telegram.org/bot${BOT_TOKEN}/sendMessage" \
    --data-urlencode "chat_id=${CHAT_ID}" \
    --data-urlencode "text=${MSG}"
  exit $?
fi

if command -v uclient-fetch >/dev/null 2>&1; then
  ENC=$(printf '%s' "$MSG" | od -An -tx1 | tr -d ' \n' | sed 's/../%&/g')
  uclient-fetch --no-check-certificate -T "$TOUT" -q -O - "https://api.telegram.org/bot${BOT_TOKEN}/sendMessage?chat_id=${CHAT_ID}&text=${ENC}"
fi

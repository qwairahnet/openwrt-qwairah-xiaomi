#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(pwd)"
OPENWRT_DIR="$ROOT_DIR/openwrt"

if [ ! -d "$OPENWRT_DIR/.git" ]; then
  rm -rf "$OPENWRT_DIR"
  git clone --branch openwrt-23.05 --depth 1 https://github.com/openwrt/openwrt.git "$OPENWRT_DIR"
else
  git -C "$OPENWRT_DIR" fetch --depth 1 origin openwrt-23.05 2>/dev/null || true
  git -C "$OPENWRT_DIR" checkout -f openwrt-23.05 2>/dev/null || true
  git -C "$OPENWRT_DIR" reset --hard origin/openwrt-23.05 2>/dev/null || true
fi

cd "$OPENWRT_DIR"

mkdir -p package/kernel/mac80211/patches/subsys
sed -i 's/20)/40)/g' package/firmware/wireless-regdb/Makefile 2>/dev/null || true

./scripts/feeds update -a
./scripts/feeds install -a

find feeds/luci package -type f \( -name "*.htm" -o -name "*.ut" -o -name "*.js" -o -name "*.lua" -o -name "*.po" \) \
  -exec sed -i 's|AL-MALAKI|QWAIRAH قويره|gi; s|OpenWrt 23.05|QWAIRAH قويره OpenWrt 23.05|g; s|https://github.com/openwrt/luci|#|g; s|Powered by LuCI.*|QWAIRAH قويره|g' {} + 2>/dev/null || true

cp -rf "$ROOT_DIR/files/." files/
cp -f "$ROOT_DIR/.config" .config

if [ -f "$ROOT_DIR/QWAIRAH-MODM" ]; then
  chmod +x "$ROOT_DIR/QWAIRAH-MODM" || true
  cp -f "$ROOT_DIR/QWAIRAH-MODM" files/usr/bin/qwairah-modm
  chmod +x files/usr/bin/qwairah-modm
fi

python3 - << 'PATCH_MK'
for mk in ["include/rootfs.mk", "package/Makefile"]:
    try:
        with open(mk, "r") as f:
            txt = f.read()
        if "$(OPKG) " in txt and "mkdir -p $(1)/tmp $(1)/var/lock" not in txt:
            txt = txt.replace("$(OPKG) ", "mkdir -p $(1)/tmp $(1)/var/lock 2>/dev/null || true; $(OPKG) ")
            with open(mk, "w") as f:
                f.write(txt)
    except FileNotFoundError:
        pass
PATCH_MK

make defconfig
make toolchain/install -j"$(nproc)"

CC_BIN=$(find staging_dir/toolchain-mipsel_24kc_gcc*/bin/mipsel-openwrt-linux-gcc 2>/dev/null | head -n 1 || true)
mkdir -p "$ROOT_DIR/files/usr/bin" files/usr/bin
if [ -n "$CC_BIN" ]; then
  "$CC_BIN" -O2 -s "$ROOT_DIR/src/qwairah_mndp.c" -o files/usr/bin/qwairah_mndp
  chmod +x files/usr/bin/qwairah_mndp
  cp -f files/usr/bin/qwairah_mndp "$ROOT_DIR/files/usr/bin/qwairah_mndp"
fi

ensure_root_orig_tmp() {
  find build_dir -maxdepth 5 -type d -name "root.orig-*" 2>/dev/null | while read -r d; do
    [ -d "$d/tmp" ] || mkdir -p "$d/tmp" "$d/var/lock" 2>/dev/null || true
  done
}

ensure_root_orig_tmp
(
  while true; do
    ensure_root_orig_tmp
    sleep 0.25
  done
) &
WATCH_PID=$!
trap 'kill "$WATCH_PID" 2>/dev/null || true' EXIT

make -j"$(nproc)" || {
  ensure_root_orig_tmp
  make -j1 target/linux/install V=sc
}

mkdir -p "$ROOT_DIR/artifacts_out"
cp -f bin/targets/ramips/mt7620/*miwifi-mini*sysupgrade.bin bin/targets/ramips/mt7620/*miwifi-mini*kernel.bin "$ROOT_DIR/artifacts_out/" 2>/dev/null || true
ls -lh "$ROOT_DIR/artifacts_out/"

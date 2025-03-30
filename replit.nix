{pkgs}: {
  deps = [
    pkgs.postgresql
    pkgs.giflib
    pkgs.pango
    pkgs.libjpeg_turbo
    pkgs.cairo
    pkgs.libuuid
  ];
}

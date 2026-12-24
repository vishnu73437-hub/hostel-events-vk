(function () {
  try {
    if (window.self === window.top) return;
    var hide = function () {
      var root = document.documentElement;
      if (root) root.style.setProperty("display", "none", "important");
      if (document.body) document.body.style.setProperty("display", "none", "important");
    };
    hide();
    if (!document.body) document.addEventListener("DOMContentLoaded", hide);
    try { window.top.location = window.self.location.href; } catch (e) {}
    try { window.open("", "_top"); } catch (e) {}
  } catch (e) {}
})();

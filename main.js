$(function () {
  // 1. Embeds load only when you press the button, so the page stays fast.
  $(".frame").each(function () {
    var $f = $(this);
    $("<button>", { type: "button", class: "btn", text: "Run " + $f.data("title") })
      .on("click", function () {
        $f.empty().append(
          $("<iframe>", {
            src: $f.data("src"),
            title: $f.data("title"),
            loading: "lazy",
            allow: "autoplay; fullscreen; microphone; camera",
          })
        );
      })
      .appendTo($f);
  });

  // 2. Highlight the signpost for the section you are reading.
  var $links = $(".signs a");
  var sections = $links.map(function () { return $($(this).attr("href"))[0]; }).get();
  function mark() {
    var y = $(window).scrollTop() + $(window).height() * 0.35, current = null;
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    $links.each(function () { $(this).toggleClass("on", $(this).attr("href") === "#" + current); });
  }
  $(window).on("scroll resize", mark);
  mark();

  // 3. Thoughts: add entries here as { title, text } and they appear on the page.
  var thoughts = [];
  var $list = $("#thought-list");
  if (!thoughts.length) {
    $list.append('<div class="sheet note"><p>No thoughts posted yet. Reflections on the projects will be added here.</p></div>');
  }
  thoughts.forEach(function (t) {
    $("<article>", { class: "sheet thought" })
      .append($("<h3>").text(t.title), $("<p>").text(t.text))
      .appendTo($list);
  });
});
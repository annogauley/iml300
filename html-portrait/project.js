/* project pages: scales the mountain collage and loads the showcase */
$(function () {
  var $footer = $('#footer-wrap'), $stage = $('.footer-stage');
  function fit() {
    var s = $footer.width() / 4500;
    $stage.css('transform', 'scale(' + s + ')');
    $footer.css('height', 3080 * s);
  }
  fit();
  $(window).on('resize', fit);

  /* the showcase: whatever link is in <body data-url="..."> */
  var url = $.trim($('body').data('url') || '');
  if (url) {
    $('#showcase-empty').prop('hidden', true);
    $('#showcase-frame').attr('src', url).prop('hidden', false);
    $('#visit').attr('href', $.trim($('body').data('visit') || '') || url).prop('hidden', false);
    $('#showcase-note').prop('hidden', false);
  }

  /* optional extra buttons (e.g. a project doc, a Figma file): data-extra / data-extra2 */
  $.each(['extra', 'extra2'], function (i, key) {
    var link = $.trim($('body').data(key) || '');
    if (link) {
      var label = $('body').data(key + '-label') || 'More';
      $('#' + key).attr('href', link).text(label + ' \u2197').prop('hidden', false);
    }
  });
});

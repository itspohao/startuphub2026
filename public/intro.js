function initIntro(team) {
  var description = $('.project_description');
  team.intro.forEach((element) => {
    $('<p>').text(element).appendTo(description);
  });
  if (team.product && team.product.length > 0) {
    $('<h4>').text('產品與服務').appendTo(description);
    team.product.forEach((element) => {
      $('<p>').text(element).appendTo(description);
    });
  }
}

function appendTeamLink(container, team, label, url) {
  var row = $('<div>').addClass('team-link-row').text(`${label}：`).appendTo(container);
  $('<a>')
    .attr({
      href: url,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': `前往${team.name}${label}（另開新視窗）`,
    })
    .text(url)
    .append($('<span>').addClass('sr-only').text('（另開新視窗）'))
    .appendTo(row);
}

function usesTextVideoLink(videoId) {
  return ['fJ9ftUHCHGU', 'GwErp4NmqrU'].includes(videoId);
}

function createYouTubeLink(videoId, title, year) {
  var skipPlaceholder = String(year) === '109';
  var encodedVideoId = encodeURIComponent(videoId);
  var thumbnailSources = [
    `https://img.youtube.com/vi/${encodedVideoId}/maxresdefault.jpg`,
    `https://img.youtube.com/vi/${encodedVideoId}/sddefault.jpg`,
    `https://img.youtube.com/vi/${encodedVideoId}/hqdefault.jpg`,
  ];
  var thumbnailIndex = 0;
  var link = $('<a>')
    .addClass('youtube-link-card')
    .attr({
      href: `https://www.youtube.com/watch?v=${encodedVideoId}`,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': `${title}（YouTube，另開新視窗）`,
    });
  function showTextLink() {
    return link.removeClass('youtube-link-card')
      .css({ display: 'inline-block', color: '#0056b3', textDecoration: 'underline' })
      .text(`${title}（另開 YouTube）`)
      .removeAttr('aria-label');
  }
  if (usesTextVideoLink(videoId)) return showTextLink();
  var thumbnail = $('<img>')
    .attr('alt', '')
    .on('load', function () {
      if (skipPlaceholder && this.naturalWidth <= 120) thumbnail.triggerHandler('error');
    })
    .on('error', function () {
      thumbnailIndex += 1;
      if (thumbnailIndex < thumbnailSources.length) {
        this.src = thumbnailSources[thumbnailIndex];
      } else {
        thumbnail.off('load error');
        if (skipPlaceholder) {
          showTextLink();
          return;
        }
        this.src = './assets/images/sme.jpg';
      }
    });
  $('<span>').addClass('youtube-thumbnail').append(thumbnail).appendTo(link);
  $('<span>').addClass('youtube-link-title').text(title).appendTo(link);
  thumbnail.attr('src', thumbnailSources[thumbnailIndex]);
  return link;
}

function initImagesCarousel(team, year) {
  var list = $('.carousel-inner');
  var indicator = $('.carousel-indicators');
  var indicatorIndex = 0;
  var index = team.assetIndex !== undefined ? team.assetIndex : team.index;


  if (team.youtube) {
    var item = $('<div>').addClass('item').appendTo(list);
    createYouTubeLink(team.youtube, `觀看${team.name}團隊介紹影片`).appendTo(item);
    $('<li>')
      .append(
        $('<button>')
          .attr({
            type: 'button',
            'data-target': '#myCarousel',
            'data-slide-to': indicatorIndex,
            'aria-label': `顯示第 ${indicatorIndex + 1} 項媒體`,
          })
          .append($('<span>').addClass('sr-only').text(`顯示第 ${indicatorIndex + 1} 項媒體`))
      )
      .appendTo(indicator);
    indicatorIndex++;
  }
  for (var i = 0; i < 2; i++) {
    var item = $('<div>').addClass('item').appendTo(list);
    var img = `./assets/images/${year}/${index}/carousel${i + 1}.jpg`;
    $('<img>')
      .attr('src', img)
      .attr('alt', `${team.name} 團隊輪播圖片 ${i + 1}`)
      .attr('onerror', 'this.src="./assets/images/sme.jpg"')
      .css('width', '100%')
      .appendTo(item);
    $('<li>')
      .append(
        $('<button>')
          .attr({
            type: 'button',
            'data-target': '#myCarousel',
            'data-slide-to': indicatorIndex,
            'aria-label': `顯示第 ${indicatorIndex + 1} 張圖片`,
          })
          .append($('<span>').addClass('sr-only').text(`顯示第 ${indicatorIndex + 1} 張圖片`))
      )
      .appendTo(indicator);
    indicatorIndex++;
  }
  list.children().first().addClass('active');
  indicator.children().first().addClass('active').find('button').attr('aria-current', 'true');
}

function initTeamsCarousel(data, year) {
  var list = $('#carousel_list');
  data.forEach(function (team) {
    var assetIndex = team.assetIndex !== undefined ? team.assetIndex : team.index;
    var img = `./assets/images/${year}/${assetIndex}/logo.jpg`;
    var card = $('<a>')
      .addClass('thumbnail our-team')
      .attr({
        href: `./intro.html?team=${team.index}&year=${year}`,
        'aria-label': `查看${team.name}團隊介紹`,
      });
    $('<img>').attr('src', img).attr('alt', `${team.name} logo`).appendTo(card);
    var content = $('<div>').addClass('team-content').appendTo(card);
    $('<h3>').addClass('title').text(team.name).appendTo(content);
    list.append(card);
  });
}

function getTeamIndex() {
  var results = new RegExp('[?&]team=([^&#]*)').exec(window.location.search);
  return results !== null ? results[1] || 0 : false;
}

function getTeamYear() {
  var results = new RegExp('[?&]year=([^&#]*)').exec(window.location.search);
  return results !== null ? results[1] || 0 : false;
}

function formatTeamValue(value, fallback) {
  if (Array.isArray(value)) {
    value = value.filter(Boolean).join('、');
  }
  return value || fallback;
}

function appendTeamInfo(container, label, value, fallback) {
  $('<div>')
    .text(`${label}：${formatTeamValue(value, fallback)}`)
    .appendTo(container);
}

function initSpContent(team, year) {
  var legacy = Number(year) >= 108 && Number(year) <= 111;
  var hasValue = value => !['', '未提供', '建置中', '暫無'].includes(String(formatTeamValue(value, '')).trim());
  var index = team.assetIndex !== undefined ? team.assetIndex : team.index;
  var hasNewContent = Array.isArray(team.section);
  var coverImage = hasNewContent ? 'cover.jpg' : 'carousel1.jpg';
  var detailTexts = hasNewContent ? team.section : team.intro || [];
  var imageCount = hasNewContent ? ('imgs' in team ? team.imgs : 2) : 2;
  // 舊年度以 carousel1.jpg 作為封面，內容圖片從 carousel2.jpg 起算，避免重複顯示封面。
  var contentImageCount = hasNewContent ? imageCount : Math.max(imageCount - 1, 0);
  var sectionTitles = ['解決方案介紹', '解決痛點', '團隊介紹'];

  $('#team-page-title').text(team.name);
  document.title = `${team.name}｜新創基地團隊｜新創圓夢網`;

  if (team.youtube) {
    var vid = $('#sp-content-vid');
    if (String(year) === '109') {
      vid.css('margin-bottom', '30px');
    } else if (!usesTextVideoLink(team.youtube)) {
      vid.addClass('video');
    }
    createYouTubeLink(team.youtube, `觀看${team.name}團隊介紹影片`, year).appendTo(vid);
  }

  var cover = $('.cover-photo');
  $('<img>')
    .attr('src', `./assets/images/${year}/${index}/${coverImage}`)
    .attr('alt', team.coverAlt || `${team.name} 封面圖片`)
    .attr('onerror', 'this.src="./assets/images/sme.jpg"')
    .css('width', '100%')
    .css('aspect-ratio', 'auto')
    .css('object-fit', 'cover')
    .appendTo($('.cover'));
  $('<p>')
    .text(`圖片來源：${team.imageSource || `由${team.name}提供`}`)
    .css('text-align', 'end')
    .css('color', '#767676')
    .css('font-size', '0.8rem')
    .appendTo(cover);

  var intro = $('.intro');
  appendTeamInfo(intro, '團隊名稱', team.name, '未提供');
  if (team.tagline) {
    appendTeamInfo(intro, '一句話形容自己', team.tagline, '');
  }
  if (!legacy) appendTeamInfo(intro, '產品服務', team.product, '未提供');
  if (!legacy || hasValue(team.stage)) appendTeamInfo(intro, '發展階段', team.stage, '未提供');
  if (!legacy || hasValue(team.found)) appendTeamInfo(intro, '登記時間', team.found, '未提供');
  if (legacy && hasValue(team.product)) appendTeamInfo(intro, '產品服務', team.product, '未提供');
  if (!legacy || hasValue(team.funding)) appendTeamInfo(intro, '募資階段', team.funding, '未提供');
  intro.addClass('label-text');

  var detail = $('.detail');
  detailTexts.forEach((text, i) => {
    var block = $('<div>')
      .css('margin-top', '24px')
      .css('text-align', 'center')
      .appendTo(detail);
    $('<h2>')
      .addClass('sr-only')
      .text((team.sectionTitles && team.sectionTitles[i]) || sectionTitles[i] || '補充資訊')
      .appendTo(block);
    var description = $('<div>')
      .css('text-align', 'left')
      .css('line-height', '35px')
      .css('font-size', '1.2rem')
      .appendTo(block);

    if (hasNewContent) {
      description.html(text);
    } else {
      // 舊年度內文保留逐行呈現，但不在前言或條列之間額外空行；原始資料不變。
      var displayText = legacy ? text.replace(/\r\n?/g, '\n').replace(/\n(?:[ \t]*\n)+/g, '\n') : text;
      description.text(displayText);
      if (legacy && text.includes('\n')) description.css('white-space', 'pre-line');
    }

    if (i < contentImageCount) {
      var imageIndex = hasNewContent && Array.isArray(team.imageOrder) ? team.imageOrder[i] - 1 : i;
      var imageName = hasNewContent ? `team_photo_${imageIndex + 1}.jpg` : `carousel${i + 2}.jpg`;
      // 各年度統一交錯排列：有影片時先文後圖；無影片時先圖後文。
      var image = $('<img>')
        .attr('src', `./assets/images/${year}/${index}/${imageName}`)
        .attr('alt', (team.imageAlts && team.imageAlts[imageIndex]) || `${team.name} 產品或團隊介紹圖片 ${i + 1}`)
        .attr('onerror', 'this.src="./assets/images/sme.jpg"')
        .css('margin-bottom', '16px')
        .css('width', '100%')
        .css('aspect-ratio', 'auto')
        .css('object-fit', 'cover');
      if (team.youtube) {
        image.css({ marginTop: '16px', marginBottom: 0 }).appendTo(block);
      } else {
        image.insertBefore(description);
      }
    }
  });

  var remark = $('.remark').addClass('label-text');
  if (legacy ? hasValue(team.web) : team.web) {
    appendTeamLink(remark, team, '官方網站', team.web);
  } else if (!legacy) {
    $('<div>').text('官方網站：建置中').appendTo(remark);
  }
  if (team.fb) appendTeamLink(remark, team, 'Facebook 官方頁面', team.fb);
  if (team.ig) appendTeamLink(remark, team, 'Instagram 官方頁面', team.ig);
  if (team.podcast) appendTeamLink(remark, team, 'Podcast', team.podcast);

  var resource = formatTeamValue(team.resource, '暫無');
  if (legacy && !hasValue(resource)) return;

  $('<div>')
    .css({ display: 'flex' })
    .html(
      `<div style='white-space: nowrap;'>徵求資源：</div><div>${resource}</div>`
    )
    .appendTo(remark);
}

$(document).ready(function () {
  var teamIndex = getTeamIndex();
  var teamYear = getTeamYear();
  var data = TEAMS[teamYear];
  var team = data && data[teamIndex];

  $('.intro-content').hide();
  if (!team || team.hidden) {
    $('#team-page-title').text('找不到團隊資料');
    document.title = '找不到團隊資料｜新創基地｜新創圓夢網';
    $('#sp-content').children().not('#team-page-title').hide();
    $('section[aria-labelledby="other-team-title"]').hide();
    return;
  }

  var visibleTeams = data.filter(team => !team.hidden);
  initSpContent(team, teamYear);
  initTeamsCarousel(visibleTeams, teamYear);

  if ($.fn.owlCarousel) {
    var carousel = $('.owl-carousel');
    var updateCarouselAccessibility = function () {
      window.setTimeout(function () {
        carousel.find('.owl-item').each(function () {
          var isHidden = !this.classList.contains('active');
          this.setAttribute('aria-hidden', String(isHidden));
          this.inert = isHidden;
        });
      });
    };
    carousel.on(
      'initialized.owl.carousel changed.owl.carousel refreshed.owl.carousel',
      updateCarouselAccessibility
    );
    carousel.owlCarousel({
      startPosition: visibleTeams.indexOf(team),
      loop: false,
      margin: 10,
      nav: true,
      navElement: 'button type="button"',
      navText: [
        '<span class="sr-only">上一個團隊</span>',
        '<span class="sr-only">下一個團隊</span>',
      ],
      dots: false,
      responsive: {
        0: {
          items: 1,
        },
        600: {
          items: 3,
        },
        1000: {
          items: 5,
        },
      },
    });
    carousel.find('.owl-prev').attr('aria-label', '上一個團隊');
    carousel.find('.owl-next').attr('aria-label', '下一個團隊');
  }
});

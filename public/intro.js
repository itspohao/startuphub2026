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

function createYouTubeLink(videoId, title, year, thumbnailPath) {
  var skipPlaceholder = String(year) === '109';
  var encodedVideoId = encodeURIComponent(videoId);
  var thumbnailSources = [
    `https://img.youtube.com/vi/${encodedVideoId}/maxresdefault.jpg`,
    `https://img.youtube.com/vi/${encodedVideoId}/sddefault.jpg`,
    `https://img.youtube.com/vi/${encodedVideoId}/hqdefault.jpg`,
  ];
  // 優先使用團隊提供的原尺寸縮圖；檔案載入失敗時仍保留 YouTube 縮圖備援。
  if (thumbnailPath) thumbnailSources.unshift(thumbnailPath);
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
  if (thumbnailPath) {
    thumbnail.attr({ width: 1920, height: 1080, loading: 'lazy', decoding: 'async' });
  }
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

function formatTeamInfoValue(value) {
  var missingValues = ['', '未提供', '未填寫', '未填', '暫無', '建置中', '尚未登記', '未登記', 'N/A', 'NA', '無', '無資料', '不適用', '-', '--', '—', '–', '－'];
  return (Array.isArray(value) ? value : [value])
    .map(item => item === null || item === undefined ? '' : String(item).trim())
    .filter(item => !missingValues.includes(item.replace(/\s/g, '').replace(/[。．.:：]+$/g, '').toUpperCase()))
    .join('、');
}

function appendTeamInfo(container, label, value) {
  var text = formatTeamInfoValue(value);
  if (!text) return;
  if (label === '登記時間') {
    text = text.replace(/^(\d{2,3})年(\d{1,2})月(?:(\d{1,2})日)?$/, function (_, year, month, day) {
      return `${year}年${Number(month)}月${day === undefined ? '' : `${Number(day)}日`}`;
    });
  } else if (label === '募資階段') {
    text = text.replace(/^Pre\s*-\s*seed$/i, 'Pre-Seed')
      .replace(/^Pre\s*-\s*A\s*輪$/i, 'Pre-A輪')
      .replace(/^3F\s*[（(]\s*Family\s*、\s*Friend\s*、\s*Fool\s*[）)]$/i, '3F（Family、Friend、Fool）');
  }
  $('<div>')
    .text(`${label}：${text}`)
    .appendTo(container);
}

// 統一呈現層的段落與條列；原始資料、文字、強調及連結維持不變。
function normalizeTeamDescription(element, plainText) {
  var output = document.createDocumentFragment();
  var paragraph;
  var inlineCopies;
  function flushParagraph() {
    if (paragraph && paragraph.textContent.trim()) output.appendChild(paragraph);
    paragraph = null;
    inlineCopies = new Map();
  }
  function appendText(text, ancestors) {
    if (!text) return;
    if (!paragraph) paragraph = document.createElement('p');
    var parent = paragraph;
    ancestors.forEach(function (original) {
      if (!inlineCopies.has(original)) {
        var copy = original.cloneNode(false);
        parent.appendChild(copy);
        inlineCopies.set(original, copy);
      }
      parent = inlineCopies.get(original);
    });
    parent.appendChild(document.createTextNode(text));
  }
  function appendInline(node, ancestors) {
    if (node.nodeType === 3) {
      var lines = plainText ? node.textContent.split(/\r\n?|\n/) : [node.textContent];
      lines.forEach(function (line, index) {
        if (index) flushParagraph();
        appendText(line, ancestors);
      });
    } else if (node.nodeType === 1) {
      if (node.tagName === 'BR') {
        flushParagraph();
      } else {
        Array.from(node.childNodes).forEach(child => appendInline(child, ancestors.concat(node)));
      }
    }
  }
  flushParagraph();
  Array.from(element.childNodes).forEach(function (node) {
    if (node.nodeType === 1 && node.tagName === 'P') {
      flushParagraph();
      Array.from(node.childNodes).forEach(child => appendInline(child, []));
      flushParagraph();
    } else if (node.nodeType === 1 && /^(UL|OL|H[2-6])$/.test(node.tagName)) {
      flushParagraph();
      output.appendChild(node);
    } else {
      appendInline(node, []);
    }
  });
  flushParagraph();
  element.replaceChildren(output);

  var list = null;
  Array.from(element.children).forEach(function (child) {
    var match = child.tagName === 'P' && child.textContent.match(/^\s*(?:([●•▪◦])\s*|(\d{1,2})[.)、）](?!\d)\s*)(?=\S)/);
    if (!match) {
      list = null;
      return;
    }
    var ordered = match[2] !== undefined;
    var tag = ordered ? 'OL' : 'UL';
    if (!list || list.tagName !== tag) {
      list = document.createElement(tag.toLowerCase());
      if (ordered) list.start = Number(match[2]);
      element.insertBefore(list, child);
    }
    var item = document.createElement('li');
    if (ordered) item.value = Number(match[2]);
    // 保留原條列符號，便於內容完整性檢查；畫面由語意化清單顯示符號。
    item.dataset.originalListPrefix = match[0];
    var remaining = match[0].length;
    var walker = document.createTreeWalker(child, NodeFilter.SHOW_TEXT);
    var textNode;
    while (remaining && (textNode = walker.nextNode())) {
      var removed = Math.min(remaining, textNode.textContent.length);
      textNode.textContent = textNode.textContent.slice(removed);
      remaining -= removed;
    }
    item.append.apply(item, Array.from(child.childNodes));
    list.appendChild(item);
    child.remove();
  });
  element.querySelectorAll('p, ul, ol, li, h2, h3, h4, h5, h6').forEach(function (node) {
    node.style.removeProperty('margin');
    node.style.removeProperty('padding');
    ['top', 'right', 'bottom', 'left'].forEach(function (side) {
      node.style.removeProperty(`margin-${side}`);
      node.style.removeProperty(`padding-${side}`);
    });
    if (node.tagName === 'P' && !node.textContent.trim()) node.remove();
  });
}

function initSpContent(team, year) {
  var index = team.assetIndex !== undefined ? team.assetIndex : team.index;
  var hasNewContent = Array.isArray(team.section);
  var coverImage = team.coverImage || (hasNewContent ? 'cover.jpg' : 'carousel1.jpg');
  var detailTexts = hasNewContent ? team.section : team.intro || [];
  var imageCount = hasNewContent ? ('imgs' in team ? team.imgs : 2) : 2;
  // 舊年度以 carousel1.jpg 作為封面，內容圖片從 carousel2.jpg 起算，避免重複顯示封面。
  var contentImageCount = hasNewContent ? imageCount : Math.max(imageCount - 1, 0);
  var sectionTitles = ['解決方案介紹', '解決痛點', '團隊介紹'];

  $('#team-page-title').text(team.name);
  document.title = `${team.name}｜新創基地團隊｜新創圓夢網`;

  if (team.youtube) {
    var vid = $('#sp-content-vid');
    if (String(year) === '109' || String(year) === '115') {
      // 卡片本身提供 16:9 縮圖；自然高度可容納手機版常駐顯示的影片標題。
      vid.css('margin-bottom', '30px');
    } else if (!usesTextVideoLink(team.youtube)) {
      vid.addClass('video');
    }
    var thumbnailPath = team.youtubeThumbnail ? `./assets/images/${year}/${index}/${team.youtubeThumbnail}` : undefined;
    createYouTubeLink(team.youtube, `觀看${team.name}團隊介紹影片`, year, thumbnailPath).appendTo(vid);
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
  appendTeamInfo(intro, '團隊名稱', team.name);
  if (team.tagline) {
    appendTeamInfo(intro, '一句話形容自己', team.tagline);
  }
  appendTeamInfo(intro, '產品服務', team.product);
  appendTeamInfo(intro, '發展階段', team.stage);
  appendTeamInfo(intro, '登記時間', team.found);
  appendTeamInfo(intro, '募資階段', team.funding);
  intro.addClass('label-text');

  var detail = $('.detail');
  detailTexts.forEach((text, i) => {
    var block = $('<div>')
      .addClass('team-detail-section')
      .appendTo(detail);
    $('<h2>')
      .addClass('sr-only')
      .text((team.sectionTitles && team.sectionTitles[i]) || sectionTitles[i] || '補充資訊')
      .appendTo(block);
    var description = $('<div>')
      .addClass('team-description')
      .appendTo(block);

    if (hasNewContent) {
      description.html(text);
    } else {
      description.text(text);
    }
    normalizeTeamDescription(description[0], !hasNewContent);
    block.addClass(team.youtube && i < contentImageCount ? 'ends-with-image' : 'ends-with-text');
    if (i >= contentImageCount) block.addClass('text-only');

    if (i < contentImageCount) {
      var imageIndex = hasNewContent && Array.isArray(team.imageOrder) ? team.imageOrder[i] - 1 : i;
      var imageName = hasNewContent && Array.isArray(team.contentImages)
        ? team.contentImages[i]
        : hasNewContent ? `team_photo_${imageIndex + 1}.jpg` : `carousel${i + 2}.jpg`;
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
  [['官方網站', team.web], ['Facebook 官方頁面', team.fb], ['Instagram 官方頁面', team.ig], ['Podcast', team.podcast]]
    .forEach(function (entry) {
      var url = formatTeamInfoValue(entry[1]);
      if (url) appendTeamLink(remark, team, entry[0], url);
    });

  var resource = formatTeamInfoValue(team.resource);
  if (resource) {
    var row = $('<div>').addClass('team-resource-row').appendTo(remark);
    $('<div>').addClass('team-resource-label').text('徵求資源：').appendTo(row);
    var resourceContent = $('<div>').addClass('team-description team-resource-content').html(resource).appendTo(row);
    normalizeTeamDescription(resourceContent[0], false);
  }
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

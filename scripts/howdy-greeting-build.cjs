// Apply Luke’s artwork to the source homepage without rewriting encoded portraits.
const inkStar = 'M136 658 L160 655 Q167 644 176 628 L188 651 L210 661 L191 672 L182 699 L168 680 Q151 692 137 698 L150 675 Z';
const heroAccents = `<g class="howdy-margin-ink" stroke-linejoin="round">
  <path d="${inkStar}" transform="translate(66 3) scale(.38) translate(-136 -628)" stroke="var(--howdy-smile)" stroke-width="7.5" style="--delay:1450ms;--time:225ms"/>
  <path d="M316 38 Q321 32 326 29" stroke="var(--howdy-eyes)" stroke-width="3.2" style="--delay:1590ms;--time:95ms"/>
  <path d="M320 50 Q326 48 333 48" stroke="var(--howdy-smile)" stroke-width="3.2" style="--delay:1660ms;--time:95ms"/>
</g>`;
const changes = [
  [
    "<div class=\"greeting-stickers\"><h1 id=\"hero-title\">[\\s\\S]*?(?=<div class=\"magic-panel\">)",
    "<div class=\"greeting-stickers howdy-greeting\"><h1 id=\"hero-title\" aria-label=\"Howdy!\"><svg class=\"howdy-word\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 338 165\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"17\"><g transform=\"translate(12 18) scale(.48) rotate(24) translate(-247 -729)\"><path d=\"M247 729 C272 770 287 811 316 852 Q332 875 350 899\" style=\"--delay:0ms;--time:168ms\"/><path d=\"M322 707 C347 741 361 781 386 817 Q414 846 435 879\" style=\"--delay:127ms;--time:168ms\"/><path d=\"M293 825 Q325 806 369 781\" style=\"--delay:255ms;--time:115ms\"/><path d=\"M443 824 C425 799 419 781 435 762 C451 743 478 744 493 762 C510 782 498 804 476 823 Q457 839 443 824\" style=\"--delay:352ms;--time:200ms\"/><path d=\"M511 737 Q527 760 531 793 C534 827 558 780 565 741 Q567 729 571 743 C580 773 603 765 613 747 C621 728 617 708 607 697\" style=\"--delay:524ms;--time:215ms\"/><path d=\"M681 665 C654 669 637 699 640 727 C641 745 655 755 674 749 Q695 741 710 701\" style=\"--delay:719ms;--time:151ms\"/><path d=\"M648 593 C668 624 679 656 708 704\" style=\"--delay:831ms;--time:138ms\"/><path d=\"M735 641 Q735 677 756 691 C780 706 790 668 795 611 C799 597 801 624 802 651 Q802 690 815 727 L830 767\" style=\"--delay:946ms;--time:221ms\"/><path d=\"M789 467 Q806 489 814 517 Q834 550 863 604\" style=\"--delay:1102ms;--time:110ms\"/><path d=\"M902 643 Q901 653 899 661\" style=\"--delay:1200ms;--time:65ms\"/></g>" + heroAccents + "</svg></h1><button class=\"howdy-smile\" type=\"button\" aria-label=\"Tap the smile for a little surprise\" hidden><svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 36 34\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"4.8\"><path d=\"M7 8l2 1.5\" style=\"--delay:1210ms;--time:67ms\"/><path d=\"M26 7l3 .7\" style=\"--delay:1268ms;--time:67ms\"/><path d=\"M14 18Q19 31 26 18\" style=\"--delay:1330ms;--time:145ms\"/></svg></button><noscript><span class=\"howdy-smile-static\"><svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 36 34\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"4.8\"><path d=\"M7 8l2 1.5\" style=\"--delay:1210ms;--time:67ms\"/><path d=\"M26 7l3 .7\" style=\"--delay:1268ms;--time:67ms\"/><path d=\"M14 18Q19 31 26 18\" style=\"--delay:1330ms;--time:145ms\"/></svg></span></noscript><span class=\"howdy-status\" role=\"status\"></span></div><p class=\"howdy-intro-copy\">Welcome to my little corner of the internet! A little creative, a little adventurous, and never just <span class=\"lv-keep-words\">one thing.</span></p>"
  ],
  [
    "<p class=\"lv-clue\">Some stars hold more magic than others\\.</p>",
    "<p class=\"lv-clue lv-pencil-clue\"><button type=\"button\" class=\"lv-pencil-trigger\" id=\"lv-pencil-trigger\" aria-label=\"Open the hidden universe\" aria-haspopup=\"dialog\" hidden><svg class=\"lv-pencil-star\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"127 618 92 90\"><defs><pattern id=\"lv-pencil-clue\" width=\"14\" height=\"15\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(32)\"><path d=\"M0 2H14M0 7H14M0 12H14\" stroke=\"#965609\" stroke-width=\"2\" opacity=\".56\"/></pattern></defs><path d=\"M136 658 L160 655 Q167 644 176 628 L188 651 L210 661 L191 672 L182 699 L168 680 Q151 692 137 698 L150 675 Z\" fill=\"#ffcf6c\" stroke=\"#965609\" stroke-width=\"6.5\" stroke-linejoin=\"round\"/><path d=\"M136 658 L160 655 Q167 644 176 628 L188 651 L210 661 L191 672 L182 699 L168 680 Q151 692 137 698 L150 675 Z\" fill=\"url(#lv-pencil-clue)\"/></svg></button><span>Some stars hold more magic <span class=\"lv-keep-words\">than others.</span></span></p>"
  ],
  [
    "The Lukeverse Journal(?=</)",
    "The Lukeverse journal<svg class=\"lv-pencil-star\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"969 687 78 98\"><defs><pattern id=\"lv-pencil-journal\" width=\"14\" height=\"15\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(-28)\"><path d=\"M0 2H14M0 7H14M0 12H14\" stroke=\"#6d479a\" stroke-width=\"2\" opacity=\".56\"/></pattern></defs><path d=\"M980 714 L996 721 L1020 697 L1017 725 L1037 726 L1023 740 L1019 774 L1006 749 L983 773 L993 746 Q980 739 980 714 Z\" fill=\"#dec6ff\" stroke=\"#6d479a\" stroke-width=\"6.5\" stroke-linejoin=\"round\"/><path d=\"M980 714 L996 721 L1020 697 L1017 725 L1037 726 L1023 740 L1019 774 L1006 749 L983 773 L993 746 Q980 739 980 714 Z\" fill=\"url(#lv-pencil-journal)\"/></svg>",
    "i"
  ],
  [
    "<h2>See you out there\\. ✦</h2>",
    "<h2 class=\"lv-pencil-farewell\">See you out there. <svg class=\"lv-pencil-star\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"127 618 92 90\"><defs><pattern id=\"lv-pencil-footer\" width=\"14\" height=\"15\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(32)\"><path d=\"M0 2H14M0 7H14M0 12H14\" stroke=\"#965609\" stroke-width=\"2\" opacity=\".56\"/></pattern></defs><path d=\"M136 658 L160 655 Q167 644 176 628 L188 651 L210 661 L191 672 L182 699 L168 680 Q151 692 137 698 L150 675 Z\" fill=\"#ffcf6c\" stroke=\"#965609\" stroke-width=\"6.5\" stroke-linejoin=\"round\"/><path d=\"M136 658 L160 655 Q167 644 176 628 L188 651 L210 661 L191 672 L182 699 L168 680 Q151 692 137 698 L150 675 Z\" fill=\"url(#lv-pencil-footer)\"/></svg></h2>"
  ],
  [
    "<script>\\(\\(\\)=>\\{const b=document.getElementById\\('greeting-peach'\\)[\\s\\S]*?</script>",
    ""
  ],
  [
    "<style>\\s*\\.hero \\.greeting-stickers\\{position:relative;display:flex;[\\s\\S]*?</style>",
    ""
  ]
];
module.exports = (html) => {
  if (html.includes('class="greeting-stickers howdy-greeting"')) return html;
  for (const [pattern,value,flags] of changes) {
    const match = new RegExp(pattern, flags || '');
    if (!match.test(html)) throw new Error('Lukeverse greeting build: matching homepage section not found');
    html = html.replace(match, () => value);
  }
  return html.replace(/(?:\.hero )?\.greeting-peach\{[^}]*\}/g, '').replace(
    'Luke smiling with a peace sign, a rainbow, and the Hey Sugar Peaches greeting.',
    'Luke smiling with a peace sign and a rainbow.'
  );
};

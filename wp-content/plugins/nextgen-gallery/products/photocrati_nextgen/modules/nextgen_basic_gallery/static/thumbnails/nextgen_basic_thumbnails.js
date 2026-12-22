/* Statika retejo: klako al bildeto malfermas la grandan bildon en la sama pagxo.
   (La originala skripto de WordPress kondukis al /nggallery/image/..., kiu ne plu ekzistas.) */
jQuery(function($) {
    if (!$.fn.fancybox) return; // sen fancybox la ligilo simple malfermas la bildon
    $('.ngg-galleryoverview').each(function(i) {
        $(this).find('a.use_imagebrowser_effect').attr('rel', 'galerio-' + i).fancybox({
            titlePosition: 'inside',
            onComplete: function() {
                $('#fancybox-wrap').css('z-index', 10000);
            }
        });
    });
});

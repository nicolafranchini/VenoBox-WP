import VenoBox from 'venobox';
import 'venobox/dist/venobox.min.css';

/**
 * VenoBox initialization for WordPress
 */
const VenoboxWP = (function() {
    "use strict";

    // VENOBOX is a global object provided by WordPress wp_localize_script
    if (typeof VENOBOX === 'undefined') {
        return { init: () => {} };
    }

    // Convert values from 0/1 to false/true
    var numeratio = false, infinigall = false, autoplay = false, arrows = true, nav_keyboard = true, nav_touch = true, fit_view = false, overlay_blurred = false;

    if (VENOBOX.numeratio) {
        numeratio = true;
    }
    if (VENOBOX.infinigall) {
        infinigall = true;
    }
    if (VENOBOX.autoplay) {
        autoplay = true;
    }
    if (VENOBOX.arrows) {
        arrows = false;
    }
    if (VENOBOX.nav_keyboard) {
        nav_keyboard = false;
    }
    if (VENOBOX.nav_touch) {
        nav_touch = false;
    }
    if (VENOBOX.fit_view) {
        fit_view = true;
    }
    if (VENOBOX.overlay_blurred) {
        overlay_blurred = true;
    }

    // Detects the end of an ajax request being made for Search & Filter Pro
    if (VENOBOX.searchfp) {
        document.addEventListener('sf:ajaxfinish', enableVenoBox);
        document.addEventListener('.searchandfilter', enableVenoBox);
    }

    // Detects the end of an ajax request being made for Facet WP
    if (VENOBOX.facetwp) {
        document.addEventListener('facetwp-loaded', enableVenoBox);
    }

    function isImage(url) {
        return(/\.(jpeg|jpg|gif|png|webp)$/i.test(url));
    }

    function isVideo(url) {
        var regYt = /(https?:\/\/)?((www\.)?(youtube(-nocookie)?|youtube.googleapis)\.com.*(v\/|v=|vi=|vi\/|e\/|embed\/|user\/.*\/u\/\d+\/)|youtu\.be\/)([_0-9a-z-]+)/i;
        var regVim = /^.*(vimeo\.com\/)((channels\/[A-z]+\/)|(groups\/[A-z]+\/videos\/))?([0-9]+)/;
        if (
            /\.(mp4|ogg|ogv|mov|webm)$/i.test(url) || 
            url.match(regYt) || url.match(regVim)
        ) {
            return true;
        }
        return false;
    }

    // Images
    function initImages(boxlinks) {

        var linklist = [];
        for (var i=0,l=boxlinks.length; i<l; i++) {
            if (boxlinks[i].getAttribute('href')) {
                if (isImage(boxlinks[i].getAttribute('href'))) {
                    linklist.push(boxlinks[i]);
                }
            }
        }

        linklist.forEach(function(el, i){

            if (el.href.indexOf('?') < 0) {
                el.classList.add('venobox');

                var imgSelector = el.querySelector("img");

                if (!el.hasAttribute('data-gall') ) {
                    el.dataset.gall = 'gallery';
                }

                // Set Title from one of three options
                if (imgSelector) {
                    switch (VENOBOX.title_select) {
                        case '1':
                            el.setAttribute("title", imgSelector.getAttribute("alt"));
                            break;
                        case '2':
                            el.setAttribute("title", imgSelector.getAttribute("title"));
                            break;
                        case '3':
                            var gallItem = el.closest("figure");
                            if (gallItem) {
                                var caption = gallItem.querySelector("figcaption");
                                if (caption) {
                                    el.setAttribute("title", caption.innerText);
                                }
                            }
                        break;
                            default:
                        return;
                    }
                }
            }
        });
    }

    // Galleries
    function initGalleries() {
        const wooGalleries = document.querySelectorAll('.wp-block-woocommerce-product-gallery, .wc-block-product-gallery, .woocommerce-product-gallery');

        // Set galleries to have unique data-gall sets
        const galleries = document.querySelectorAll('div[id^="gallery"], .gallery-row, .wp-block-gallery, .woocommerce-product-gallery, .wp-block-woocommerce-product-gallery, .wc-block-product-gallery');
        galleries.forEach(function(gallery, i){
            const allLinks = gallery.querySelectorAll('a');
            allLinks.forEach(function(link, index){
                link.dataset.gall = 'venoset-'+i;
            });
        });

        // Set custom galleries to have unique data-gall sets
        const vb_galleries = document.querySelectorAll('.venobox-gall');
        vb_galleries.forEach(function(gallery, i){
            const allLinks = gallery.querySelectorAll('a');
            allLinks.forEach(function(link, index){
                link.dataset.gall = 'vb-venoset-'+i;
            });
        });

        // Jetpacks caption as title
        if (VENOBOX.title_select == 3) {
            const tiledgalleries = document.querySelectorAll('.tiled-gallery-item a');
            tiledgalleries.forEach(function(tiledgall, i){
                const gallItem = tiledgall.closest('.tiled-gallery-item');
                if (gallItem) {
                    const caption = gallItem.querySelector(".tiled-gallery-caption").innerText;
                    if (caption) {
                        tiledgall.setAttribute("title", caption);
                    }
                }
            });
        }
    }

    // Videos
    function initVideos(vidlinks) {
        var vidlist = [];
        vidlinks.forEach(function(vidlink){
            if (vidlink.getAttribute('href')) {
                if ( isVideo(vidlink.getAttribute('href')) ) {
                    vidlist.push(vidlink);
                }
            }
        });

        vidlist.forEach(function(el){
            el.classList.add('venobox');
            el.dataset.vbtype = 'video';
            // Dont replace the data-gall if already set
            if ( ! el.hasAttribute('data-gall')) {
                el.dataset.gall = 'gallery';
            }
        });
    }

    // iFrames
    function initIframes() {
        const allBoxes = document.querySelectorAll('.venobox-iframe');
        allBoxes.forEach(function(box){
            box.dataset.vbtype = 'iframe';
            if ( ! box.hasAttribute('data-gall')) {
                box.dataset.gall = 'gallery';
            }
            box.classList.add('venobox');
        });
    }

    // inline content
    function initinline() {
        const allBoxes = document.querySelectorAll('.venobox-inline');
        allBoxes.forEach(function(box){
            box.dataset.vbtype = 'inline';
            if ( ! box.hasAttribute('data-gall')) {
                box.dataset.gall = 'gallery';
            }
            box.classList.add('venobox');
        });
    }

    // Ajax content
    function initAjax() {
        const allBoxes = document.querySelectorAll('.venobox-ajax');
        allBoxes.forEach(function(box){
            box.dataset.vbtype = 'ajax';
            if ( ! box.hasAttribute('data-gall')) {
                box.dataset.gall = 'gallery';
            }
            box.classList.add('venobox');
        });
    }

    function setDataAttributes() {
        const fit_refs = document.querySelectorAll('.venobox-fitview');
        fit_refs.forEach(function(fitwrap){
            const fitlinks = fitwrap.querySelectorAll('a[href]');
            fitlinks.forEach(function(fitlink){
                fitlink.dataset.fitview = 1
            });
        });
    }

    // Default settings
    let vboxBatchCounter = 0;
    let initialLoadFinished = false;

    function defaultSettings() {
        const uninitialized = document.querySelectorAll('.venobox:not(.vbox-initialized)');
        if (uninitialized.length > 0) {
            vboxBatchCounter++;
            const batchClass = 'vbox-initialized-' + vboxBatchCounter;
            uninitialized.forEach(function(el) {
                el.classList.add('vbox-initialized', batchClass);
            });
            new VenoBox({
                selector: '.' + batchClass,
                maxWidth: VENOBOX.max_width,
                navigation: arrows, // default: false
                navKeyboard: nav_keyboard,
                navTouch: nav_touch,
                navSpeed: VENOBOX.nav_speed,
                titleStyle: VENOBOX.title_style,
                shareStyle: VENOBOX.share_style,
                toolsBackground: VENOBOX.nav_elements_bg, // 'transparent'
                toolsColor: VENOBOX.nav_elements,
                bgcolor: VENOBOX.border_color,
                border: VENOBOX.border_width,
                numeration: numeratio, // default: false
                infinigall: infinigall, // default: false
                autoplay: autoplay, // default: false
                overlayColor: VENOBOX.overlay,
                overlayBlurred: overlay_blurred,
                spinner: VENOBOX.preloader,
                titlePosition: VENOBOX.title_position,
                spinColor: VENOBOX.nav_elements,
                share: VENOBOX.share,
                ratio: VENOBOX.ratio,
                fitView: fit_view,
                initialScale: VENOBOX.initial_scale,
                transitionSpeed: VENOBOX.transition_speed
            });
        }
    }

    function updateImgLink(img) {
        if (img.closest('.wc-block-product-gallery-thumbnails, .flex-control-thumbs')) {
            return;
        }
        
        let originalUrl = '';
        const srcset = img.getAttribute('srcset');
        if (srcset) {
            const sources = srcset.split(',').map(s => s.trim().split(' '));
            let maxVal = 0;
            let maxUrl = '';
            sources.forEach(source => {
                const url = source[0];
                const widthStr = source[1];
                if (widthStr && widthStr.endsWith('w')) {
                    const width = parseInt(widthStr.slice(0, -1), 10);
                    if (width > maxVal) {
                        maxVal = width;
                        maxUrl = url;
                    }
                } else {
                    maxUrl = url;
                }
            });
            originalUrl = maxUrl;
        }
        
        if (!originalUrl) {
            const src = img.getAttribute('src');
            if (src) {
                originalUrl = src.replace(/-[0-9]+x[0-9]+(\.[a-zA-Z0-9]+)$/, '$1');
            }
        }
        
        if (originalUrl) {
            let link = img.closest('a');
            let isNew = false;
            if (!link) {
                link = document.createElement('a');
                img.parentNode.insertBefore(link, img);
                link.appendChild(img);
                isNew = true;
            }
            link.setAttribute('href', originalUrl);
            if (!link.classList.contains('venobox')) {
                link.classList.add('venobox');
                isNew = true;
            }
            if (!link.hasAttribute('data-gall')) {
                link.dataset.gall = 'gallery';
            }
            
            if (isNew && initialLoadFinished) {
                initNewElements();
            }
        }
    }

    function initNewElements() {
        if ( ! VENOBOX.disabled ) {
            const allLinks = document.querySelectorAll('a[href]');
            enableVenoBox(allLinks);
        }
    }

    function initWooCommerceBlocks() {
        const wooGalleries = document.querySelectorAll('.wp-block-woocommerce-product-gallery, .wc-block-product-gallery, .woocommerce-product-gallery');
        
        wooGalleries.forEach(function(gallery) {
            // Process existing images
            const imgs = gallery.querySelectorAll('img');
            imgs.forEach(updateImgLink);

            // Setup observer specifically for this gallery wrapper if not already observed
            if (typeof MutationObserver !== 'undefined' && !gallery.dataset.vboxObserved) {
                gallery.dataset.vboxObserved = '1';
                const observer = new MutationObserver(function(mutations) {
                    mutations.forEach(function(mutation) {
                        if (mutation.type === 'attributes' && (mutation.attributeName === 'src' || mutation.attributeName === 'srcset')) {
                            const img = mutation.target;
                            if (img.tagName === 'IMG') {
                                updateImgLink(img);
                            }
                        } else if (mutation.type === 'childList') {
                            mutation.addedNodes.forEach(function(node) {
                                if (node.nodeType === 1) { // Element node
                                    if (node.tagName === 'IMG') {
                                        updateImgLink(node);
                                    } else if (node.querySelectorAll) {
                                        const imgs = node.querySelectorAll('img');
                                        imgs.forEach(updateImgLink);
                                    }
                                }
                            });
                        }
                    });
                });

                observer.observe(gallery, {
                    childList: true,
                    subtree: true,
                    attributes: true,
                    attributeFilter: ['src', 'srcset']
                });
            }
        });
    }

    function enableVenoBox(allLinks){
        setDataAttributes();
        initIframes();
        initinline();
        initAjax();

        if (VENOBOX.all_images) {
            initImages(allLinks);
            initGalleries();
        }
        if (VENOBOX.all_videos) {
            initVideos(allLinks);
        }
        if (VENOBOX.woocommerce) {
            initWooCommerceBlocks();
        }
        defaultSettings();
    }

    function init(){
        if ( ! VENOBOX.disabled ) {
            const allLinks = document.querySelectorAll('a[href]:not(.no-venobox)');
            enableVenoBox(allLinks);
            initialLoadFinished = true;
        }
    }

    return {
        init
    };
})();

// Initialize the plugin
VenoboxWP.init();

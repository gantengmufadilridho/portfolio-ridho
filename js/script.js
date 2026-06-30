// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initLoadingScreen();
    initNavbar();
    initMobileMenu();
    initSmoothScroll();
    initBackToTop();
    initAOS();
    initTypingEffect();
    initProfileManager();
    initProgressBars();
});

// ==========================================
// LOADING SCREEN
// ==========================================
function initLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');

    window.addEventListener('load', () => {
        setTimeout(() => {
            if (loadingScreen) {
                loadingScreen.classList.add('hidden');
            }
        }, 800);
    });

    setTimeout(() => {
        if (loadingScreen && !loadingScreen.classList.contains('hidden')) {
            loadingScreen.classList.add('hidden');
        }
    }, 3000);
}

// ==========================================
// NAVBAR
// ==========================================
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('backToTop');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.08)';
        } else {
            navbar.style.boxShadow = 'none';
        }

        if (backToTop) {
            if (window.scrollY > 500) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        }

        updateActiveNav();
        initProgressBars();
    });
}

function updateActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 150;
        if (window.scrollY >= sectionTop) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

// ==========================================
// MOBILE MENU
// ==========================================
function initMobileMenu() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
    }
}

// ==========================================
// SMOOTH SCROLL
// ==========================================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#' || href.length <= 1) return;

            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const offset = 80;
                const targetPosition = target.offsetTop - offset;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ==========================================
// BACK TO TOP
// ==========================================
function initBackToTop() {
    const backToTop = document.getElementById('backToTop');

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// ==========================================
// AOS ANIMATION
// ==========================================
function initAOS() {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            once: true,
            offset: 100,
            easing: 'ease-out-cubic'
        });
    }
}

// ==========================================
// TYPING EFFECT
// ==========================================
function initTypingEffect() {
    const typingElement = document.querySelector('.typing-text');
    if (!typingElement) return;

    const texts = [
        'Junior Programmer & Web Designer',
        'Future Game Developer',
        'Tech Enthusiast',
        'UI/UX Designer'
    ];

    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
        const currentText = texts[textIndex];

        if (isDeleting) {
            typingElement.textContent = currentText.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typingElement.textContent = currentText.substring(0, charIndex + 1);
            charIndex++;
        }

        let typeSpeed = isDeleting ? 50 : 100;

        if (!isDeleting && charIndex === currentText.length) {
            typeSpeed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            textIndex = (textIndex + 1) % texts.length;
            typeSpeed = 500;
        }

        setTimeout(type, typeSpeed);
    }

    setTimeout(type, 1000);
}

// ==========================================
// PROFILE IMAGE MANAGER WITH CANVAS CROP
// ==========================================
function initProfileManager() {
    const profileUpload = document.getElementById('profileUpload');
    const profileImage = document.getElementById('profileImage');
    const imageWrapper = document.getElementById('imageWrapper');
    const sizeSlider = document.getElementById('sizeSlider');
    const sizeValue = document.getElementById('sizeValue');
    const resetBtn = document.getElementById('resetProfile');
    
    const cropModal = document.getElementById('cropModal');
    const closeModal = document.getElementById('closeModal');
    const cancelCrop = document.getElementById('cancelCrop');
    const saveCrop = document.getElementById('saveCrop');
    const cropPhoto = document.getElementById('cropPhoto');
    const cropPhotoWrapper = document.getElementById('cropPhotoWrapper');
    const cropBox = document.getElementById('cropBox');
    
    const DEFAULT_IMAGE = 'https://api.dicebear.com/7.x/avataaars/svg?seed=RidhoMufadil&backgroundColor=b6e3f4';
    const DEFAULT_SIZE = 320;
    
    let tempImageData = null;
    let isDraggingBox = false;
    let isResizingBox = false;
    let dragStart = { x: 0, y: 0, boxX: 0, boxY: 0 };
    let resizeStart = { x: 0, y: 0, w: 0, h: 0, left: 0, top: 0, handle: '' };
    
    if (!profileImage || !imageWrapper) return;
    
    // Load saved data
    const savedImage = localStorage.getItem('profileImage');
    const savedSize = localStorage.getItem('profileSize');
    
    if (savedImage && savedImage.startsWith('data:')) {
        profileImage.src = savedImage;
    }
    
    if (savedSize) {
        const size = parseInt(savedSize);
        imageWrapper.style.width = size + 'px';
        imageWrapper.style.height = size + 'px';
        if (sizeSlider) sizeSlider.value = size;
        if (sizeValue) sizeValue.textContent = size + 'px';
    }
    
    // Upload handler
    if (profileUpload) {
        profileUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            if (file.size > 5 * 1024 * 1024) {
                alert('⚠️ Ukuran file terlalu besar! Maksimal 5MB');
                profileUpload.value = '';
                return;
            }
            
            if (!file.type.match('image.*')) {
                alert('⚠️ File harus berupa gambar!');
                profileUpload.value = '';
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(event) {
                tempImageData = event.target.result;
                
                if (cropPhoto) {
                    cropPhoto.src = tempImageData;
                }
                
                setTimeout(() => {
                    if (cropBox && cropPhotoWrapper && cropPhoto) {
                        const wrapperRect = cropPhotoWrapper.getBoundingClientRect();
                        const imgRect = cropPhoto.getBoundingClientRect();
                        
                        const imgOffsetX = imgRect.left - wrapperRect.left;
                        const imgOffsetY = imgRect.top - wrapperRect.top;
                        const imgWidth = imgRect.width;
                        const imgHeight = imgRect.height;
                        
                        const boxSize = Math.min(imgWidth, imgHeight) * 0.6;
                        
                        cropBox.style.width = boxSize + 'px';
                        cropBox.style.height = boxSize + 'px';
                        cropBox.style.left = (imgOffsetX + (imgWidth - boxSize) / 2) + 'px';
                        cropBox.style.top = (imgOffsetY + (imgHeight - boxSize) / 2) + 'px';
                    }
                }, 100);
                
                if (cropModal) {
                    cropModal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                }
            };
            reader.readAsDataURL(file);
        });
    }
    
    // Drag crop box
    if (cropBox) {
        cropBox.addEventListener('mousedown', (e) => {
            const handle = e.target.closest('.resize-handle');
            if (handle) {
                isResizingBox = true;
                resizeStart = {
                    x: e.clientX,
                    y: e.clientY,
                    w: cropBox.offsetWidth,
                    h: cropBox.offsetHeight,
                    left: cropBox.offsetLeft,
                    top: cropBox.offsetTop,
                    handle: handle.dataset.handle
                };
                cropBox.classList.add('resizing');
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            
            isDraggingBox = true;
            dragStart = {
                x: e.clientX,
                y: e.clientY,
                boxX: cropBox.offsetLeft,
                boxY: cropBox.offsetTop
            };
            cropBox.classList.add('dragging');
            e.preventDefault();
        });
        
        cropBox.addEventListener('touchstart', (e) => {
            const handle = e.target.closest('.resize-handle');
            if (handle) {
                isResizingBox = true;
                const touch = e.touches[0];
                resizeStart = {
                    x: touch.clientX,
                    y: touch.clientY,
                    w: cropBox.offsetWidth,
                    h: cropBox.offsetHeight,
                    left: cropBox.offsetLeft,
                    top: cropBox.offsetTop,
                    handle: handle.dataset.handle
                };
                cropBox.classList.add('resizing');
                return;
            }
            
            isDraggingBox = true;
            const touch = e.touches[0];
            dragStart = {
                x: touch.clientX,
                y: touch.clientY,
                boxX: cropBox.offsetLeft,
                boxY: cropBox.offsetTop
            };
            cropBox.classList.add('dragging');
        }, { passive: true });
    }
    
    // Mouse move
    document.addEventListener('mousemove', (e) => {
        if (!cropBox || !cropPhotoWrapper || !cropPhoto) return;
        
        const wrapperRect = cropPhotoWrapper.getBoundingClientRect();
        const imgRect = cropPhoto.getBoundingClientRect();
        
        const imgLeft = imgRect.left - wrapperRect.left;
        const imgTop = imgRect.top - wrapperRect.top;
        const imgRight = imgLeft + imgRect.width;
        const imgBottom = imgTop + imgRect.height;
        
        if (isDraggingBox) {
            const dx = e.clientX - dragStart.x;
            const dy = e.clientY - dragStart.y;
            
            let newX = dragStart.boxX + dx;
            let newY = dragStart.boxY + dy;
            
            newX = Math.max(imgLeft, Math.min(newX, imgRight - cropBox.offsetWidth));
            newY = Math.max(imgTop, Math.min(newY, imgBottom - cropBox.offsetHeight));
            
            cropBox.style.left = newX + 'px';
            cropBox.style.top = newY + 'px';
        }
        
        if (isResizingBox) {
            const dx = e.clientX - resizeStart.x;
            const dy = e.clientY - resizeStart.y;
            const handle = resizeStart.handle;
            
            let newW = resizeStart.w;
            let newH = resizeStart.h;
            let newLeft = resizeStart.left;
            let newTop = resizeStart.top;
            
            if (handle.includes('r')) {
                newW = Math.max(100, resizeStart.w + dx);
            }
            if (handle.includes('l')) {
                newW = Math.max(100, resizeStart.w - dx);
                newLeft = resizeStart.left + (resizeStart.w - newW);
            }
            if (handle.includes('b')) {
                newH = Math.max(100, resizeStart.h + dy);
            }
            if (handle.includes('t')) {
                newH = Math.max(100, resizeStart.h - dy);
                newTop = resizeStart.top + (resizeStart.h - newH);
            }
            
            const size = Math.max(newW, newH);
            newW = size;
            newH = size;
            
            if (handle.includes('l')) {
                newLeft = resizeStart.left + (resizeStart.w - size);
            }
            if (handle.includes('t')) {
                newTop = resizeStart.top + (resizeStart.h - size);
            }
            
            newLeft = Math.max(imgLeft, Math.min(newLeft, imgRight - size));
            newTop = Math.max(imgTop, Math.min(newTop, imgBottom - size));
            
            const maxSize = Math.min(imgRect.width, imgRect.height);
            const finalSize = Math.min(size, maxSize);
            
            cropBox.style.width = finalSize + 'px';
            cropBox.style.height = finalSize + 'px';
            cropBox.style.left = newLeft + 'px';
            cropBox.style.top = newTop + 'px';
        }
    });
    
    document.addEventListener('mouseup', () => {
        isDraggingBox = false;
        isResizingBox = false;
        if (cropBox) {
            cropBox.classList.remove('dragging', 'resizing');
        }
    });
    
    // Touch move
    document.addEventListener('touchmove', (e) => {
        if (!cropBox || !cropPhotoWrapper || !cropPhoto) return;
        
        const touch = e.touches[0];
        const wrapperRect = cropPhotoWrapper.getBoundingClientRect();
        const imgRect = cropPhoto.getBoundingClientRect();
        
        const imgLeft = imgRect.left - wrapperRect.left;
        const imgTop = imgRect.top - wrapperRect.top;
        const imgRight = imgLeft + imgRect.width;
        const imgBottom = imgTop + imgRect.height;
        
        if (isDraggingBox) {
            const dx = touch.clientX - dragStart.x;
            const dy = touch.clientY - dragStart.y;
            
            let newX = dragStart.boxX + dx;
            let newY = dragStart.boxY + dy;
            
            newX = Math.max(imgLeft, Math.min(newX, imgRight - cropBox.offsetWidth));
            newY = Math.max(imgTop, Math.min(newY, imgBottom - cropBox.offsetHeight));
            
            cropBox.style.left = newX + 'px';
            cropBox.style.top = newY + 'px';
        }
        
        if (isResizingBox) {
            const dx = touch.clientX - resizeStart.x;
            const dy = touch.clientY - resizeStart.y;
            const handle = resizeStart.handle;
            
            let newW = resizeStart.w;
            let newH = resizeStart.h;
            let newLeft = resizeStart.left;
            let newTop = resizeStart.top;
            
            if (handle.includes('r')) newW = Math.max(100, resizeStart.w + dx);
            if (handle.includes('l')) {
                newW = Math.max(100, resizeStart.w - dx);
                newLeft = resizeStart.left + (resizeStart.w - newW);
            }
            if (handle.includes('b')) newH = Math.max(100, resizeStart.h + dy);
            if (handle.includes('t')) {
                newH = Math.max(100, resizeStart.h - dy);
                newTop = resizeStart.top + (resizeStart.h - newH);
            }
            
            const size = Math.max(newW, newH);
            newW = size;
            newH = size;
            
            if (handle.includes('l')) newLeft = resizeStart.left + (resizeStart.w - size);
            if (handle.includes('t')) newTop = resizeStart.top + (resizeStart.h - size);
            
            newLeft = Math.max(imgLeft, Math.min(newLeft, imgRight - size));
            newTop = Math.max(imgTop, Math.min(newTop, imgBottom - size));
            
            const maxSize = Math.min(imgRect.width, imgRect.height);
            const finalSize = Math.min(size, maxSize);
            
            cropBox.style.width = finalSize + 'px';
            cropBox.style.height = finalSize + 'px';
            cropBox.style.left = newLeft + 'px';
            cropBox.style.top = newTop + 'px';
        }
    }, { passive: true });
    
    document.addEventListener('touchend', () => {
        isDraggingBox = false;
        isResizingBox = false;
        if (cropBox) {
            cropBox.classList.remove('dragging', 'resizing');
        }
    });
    
    // Close modal
    function closeCropModal() {
        if (cropModal) {
            cropModal.classList.remove('active');
            document.body.style.overflow = '';
        }
        tempImageData = null;
        if (profileUpload) profileUpload.value = '';
    }
    
    if (closeModal) closeModal.addEventListener('click', closeCropModal);
    if (cancelCrop) cancelCrop.addEventListener('click', closeCropModal);
    if (cropModal) {
        cropModal.addEventListener('click', (e) => {
            if (e.target === cropModal) closeCropModal();
        });
    }
    
    // Save crop - USING CANVAS
    if (saveCrop) {
        saveCrop.addEventListener('click', function() {
            if (!tempImageData || !profileImage || !cropBox || !cropPhotoWrapper || !cropPhoto) return;
            
            try {
                // Create canvas
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                // Get crop dimensions
                const cropWidth = cropBox.offsetWidth;
                const cropHeight = cropBox.offsetHeight;
                
                // Set canvas size to match crop box
                canvas.width = cropWidth;
                canvas.height = cropHeight;
                
                // Calculate positions
                const wrapperRect = cropPhotoWrapper.getBoundingClientRect();
                const imgRect = cropPhoto.getBoundingClientRect();
                
                const imgOffsetX = imgRect.left - wrapperRect.left;
                const imgOffsetY = imgRect.top - wrapperRect.top;
                
                const cropLeft = cropBox.offsetLeft - imgOffsetX;
                const cropTop = cropBox.offsetTop - imgOffsetY;
                
                // Calculate scale
                const scaleX = cropPhoto.naturalWidth / imgRect.width;
                const scaleY = cropPhoto.naturalHeight / imgRect.height;
                
                // Draw cropped area
                ctx.drawImage(
                    cropPhoto,
                    cropLeft * scaleX,
                    cropTop * scaleY,
                    cropWidth * scaleX,
                    cropHeight * scaleY,
                    0,
                    0,
                    cropWidth,
                    cropHeight
                );
                
                // Get cropped image data
                const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
                
                // Apply to profile
                profileImage.src = croppedDataUrl;
                
                // Save
                try {
                    localStorage.setItem('profileImage', croppedDataUrl);
                    localStorage.removeItem('cropData'); // Clear old crop data
                } catch (err) {
                    console.warn('localStorage penuh');
                }
                
                closeCropModal();
            } catch (err) {
                console.error('Crop error:', err);
                alert('❌ Gagal memproses gambar');
            }
        });
    }
    
    // Size slider
    if (sizeSlider && sizeValue) {
        sizeSlider.addEventListener('input', function() {
            const size = this.value;
            imageWrapper.style.width = size + 'px';
            imageWrapper.style.height = size + 'px';
            sizeValue.textContent = size + 'px';
            localStorage.setItem('profileSize', size);
        });
    }
    
    // Reset
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            if (confirm('🔄 Reset foto dan ukuran ke default?')) {
                profileImage.src = DEFAULT_IMAGE;
                profileImage.style.transform = 'none';
                localStorage.removeItem('profileImage');
                localStorage.removeItem('cropData');
                
                imageWrapper.style.width = DEFAULT_SIZE + 'px';
                imageWrapper.style.height = DEFAULT_SIZE + 'px';
                if (sizeSlider) sizeSlider.value = DEFAULT_SIZE;
                if (sizeValue) sizeValue.textContent = DEFAULT_SIZE + 'px';
                localStorage.removeItem('profileSize');
                
                if (profileUpload) profileUpload.value = '';
            }
        });
    }
    
    // Error handler
    profileImage.addEventListener('error', function() {
        if (!this.src.includes('dicebear')) {
            this.src = DEFAULT_IMAGE;
            this.style.transform = 'none';
        }
    });
}

// ==========================================
// PROGRESS BARS ANIMATION
// ==========================================
function initProgressBars() {
    const progressFills = document.querySelectorAll('.progress-fill');

    progressFills.forEach(fill => {
        const rect = fill.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;

        if (isVisible && !fill.classList.contains('animated')) {
            const width = fill.getAttribute('data-width');
            fill.style.width = width + '%';
            fill.classList.add('animated');
        }
    });
}

// ==========================================
// TECHNOLOGY DETAIL MODAL
// ==========================================
const techData = {
    html: {
        icon: '<i class="fab fa-html5"></i>',
        iconClass: 'html',
        title: 'HTML',
        status: 'Mahir',
        statusClass: 'status-ahli',
        description: '🌐 HTML\n\nHTML (HyperText Markup Language) adalah bahasa markup yang saya gunakan untuk membangun struktur dasar sebuah website. Dengan HTML, saya dapat membuat berbagai elemen seperti heading, paragraf, gambar, tombol, formulir, hingga navigasi agar halaman web tersusun dengan baik.'
    },
    css: {
        icon: '<i class="fab fa-css3-alt"></i>',
        iconClass: 'css',
        title: 'CSS',
        status: 'Mahir',
        statusClass: 'status-ahli',
        description: '🎨 CSS\n\nCSS (Cascading Style Sheets) saya gunakan untuk mengatur tampilan website agar terlihat lebih menarik dan profesional. Melalui CSS, saya dapat mengatur warna, layout, animasi, efek hover, tipografi, serta membuat tampilan website menjadi responsif di berbagai ukuran layar.'
    },
    javascript: {
        icon: '<i class="fab fa-js"></i>',
        iconClass: 'js',
        title: 'JavaScript',
        status: 'Menengah',
        statusClass: 'status-menengah',
        description: '⚡ JavaScript\n\nJavaScript adalah bahasa pemrograman yang saya gunakan untuk membuat website menjadi lebih interaktif. Dengan JavaScript, saya dapat menambahkan berbagai fitur seperti animasi, validasi form, efek saat pengguna berinteraksi dengan website, hingga membuat tampilan menjadi lebih dinamis.'
    },
    php: {
        icon: '<i class="fab fa-php"></i>',
        iconClass: 'php',
        title: 'PHP',
        status: 'Menengah',
        statusClass: 'status-menengah',
        description: '🐘 PHP\n\nPHP merupakan bahasa pemrograman yang saya pelajari untuk membangun logika pada sisi server (backend). Dengan PHP, saya dapat mengelola data, membuat sistem login, memproses formulir, serta menghubungkan website dengan database.'
    },
    laravel: {
        icon: '<i class="fab fa-laravel"></i>',
        iconClass: 'laravel',
        title: 'Laravel',
        status: 'Menengah',
        statusClass: 'status-menengah',
        description: '🌿 Laravel\n\nLaravel adalah framework PHP yang saya gunakan untuk mempermudah proses pengembangan aplikasi web. Framework ini membantu saya membangun proyek dengan struktur kode yang lebih rapi, mudah dipelihara, dan memiliki banyak fitur yang mempercepat proses pengembangan.'
    },
    mysql: {
        icon: '<i class="fas fa-database"></i>',
        iconClass: 'mysql',
        title: 'MySQL',
        status: 'Menengah',
        statusClass: 'status-menengah',
        description: '🗄️ MySQL\n\nMySQL adalah sistem manajemen database yang saya gunakan untuk menyimpan dan mengelola data pada sebuah aplikasi. Data seperti informasi pengguna, produk, transaksi, maupun data siswa dapat tersimpan dengan aman dan mudah diakses melalui aplikasi.'
    },
    nodejs: {
        icon: '<i class="fab fa-node-js"></i>',
        iconClass: 'node',
        title: 'Node.js',
        status: 'Dasar',
        statusClass: 'status-dasar',
        description: '🟢 Node.js\n\nNode.js saya pelajari sebagai runtime JavaScript yang memungkinkan JavaScript dijalankan di luar browser. Selain digunakan untuk membangun backend, Node.js juga banyak dimanfaatkan dalam proses pengembangan website modern melalui berbagai tools dan package.'
    },
    git: {
        icon: '<i class="fab fa-git-alt"></i>',
        iconClass: 'git',
        title: 'Git',
        status: 'Sedang Dipelajari',
        statusClass: 'status-belajar',
        description: '🔀 Git\n\nGit adalah sistem kontrol versi yang saya gunakan untuk mencatat setiap perubahan kode selama proses pengembangan. Dengan Git, saya dapat mengelola riwayat proyek, kembali ke versi sebelumnya jika diperlukan, dan mempermudah kolaborasi dalam sebuah tim.'
    },
    github: {
        icon: '<i class="fab fa-github"></i>',
        iconClass: 'github',
        title: 'GitHub',
        status: 'Sedang Dipelajari',
        statusClass: 'status-belajar',
        description: '🐙 GitHub\n\nGitHub merupakan platform yang saya gunakan untuk menyimpan repository secara online. Selain sebagai tempat backup proyek, GitHub juga memudahkan saya dalam berbagi hasil pekerjaan, berkolaborasi dengan developer lain, serta mempublikasikan proyek portofolio.'
    },
    composer: {
        icon: '<i class="fas fa-box"></i>',
        iconClass: 'composer',
        title: 'Composer',
        status: 'Menengah',
        statusClass: 'status-menengah',
        description: '📦 Composer\n\nComposer adalah dependency manager untuk PHP yang saya gunakan untuk mengelola library dan package yang dibutuhkan dalam sebuah proyek. Dengan Composer, proses instalasi serta pembaruan package menjadi lebih mudah dan efisien.'
    },
    figma: {
        icon: '<i class="fab fa-figma"></i>',
        iconClass: 'figma',
        title: 'Figma',
        status: 'Menengah',
        statusClass: 'status-menengah',
        description: '🎨 Figma\n\nFigma adalah aplikasi desain antarmuka yang saya gunakan untuk membuat tampilan website sebelum proses coding dimulai. Saya memanfaatkannya untuk membuat wireframe, desain UI/UX, prototype, serta merancang pengalaman pengguna yang lebih baik.'
    },
    vscode: {
        icon: '<i class="fas fa-code"></i>',
        iconClass: 'vscode',
        title: 'Visual Studio Code (VS Code)',
        status: 'Mahir',
        statusClass: 'status-ahli',
        description: '💙 Visual Studio Code (VS Code)\n\nVisual Studio Code adalah code editor utama yang saya gunakan dalam proses pengembangan website. Editor ini membantu saya menulis kode dengan lebih cepat melalui berbagai fitur seperti IntelliSense, terminal terintegrasi, debugging, serta dukungan extension yang sangat lengkap.'
    }
};

function showTechDetail(techKey) {
    const modal = document.getElementById('techModal');
    const data = techData[techKey];
    
    if (!modal || !data) return;
    
    // Update modal content
    document.getElementById('modalIcon').innerHTML = data.icon;
    document.getElementById('modalIcon').className = `tech-modal-icon ${data.iconClass}`;
    document.getElementById('modalTitle').textContent = data.title;
    document.getElementById('modalStatus').textContent = data.status;
    document.getElementById('modalStatus').className = `tech-modal-status ${data.statusClass}`;
    document.getElementById('modalDescription').textContent = data.description;
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeTechDetail() {
    const modal = document.getElementById('techModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    const modal = document.getElementById('techModal');
    if (e.target === modal) {
        closeTechDetail();
    }
});

// Close modal with ESC key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeTechDetail();
    }
});


document.addEventListener('DOMContentLoaded', function () {
    // ========== تغيير اللغة ==========
    const langToggleButton = document.getElementById("lang-toggle");
    const darkModeToggleButton = document.getElementById("dark-mode-toggle");

    let currentLang = localStorage.getItem("lang") || "fr";
    changeLanguage(currentLang);

    function changeLanguage(lang) {
        const elements = document.querySelectorAll("[data-fr], [data-ar]");
        elements.forEach(element => {
            const text = element.getAttribute(`data-${lang}`);
            if (text) {
                if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
                    element.setAttribute("placeholder", text);
                } else {
                    element.textContent = text;
                }
            }
        });

        document.documentElement.lang = lang;
        document.body.style.direction = lang === "ar" ? "rtl" : "ltr";
        localStorage.setItem("lang", lang);
    }

    langToggleButton.addEventListener("click", function () {
        currentLang = currentLang === "fr" ? "ar" : "fr";
        changeLanguage(currentLang);
    });

    // ========== الوضع الليلي ==========
    darkModeToggleButton.addEventListener("click", function () {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        localStorage.setItem("darkMode", isDark ? "enabled" : "disabled");
    });

    if (localStorage.getItem("darkMode") === "enabled") {
        document.body.classList.add("dark-mode");
    }

    // ========== Navbar Sticky ==========
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', function () {
        if (window.scrollY > 100) {
            navbar.classList.add("sticky");
        } else {
            navbar.classList.remove("sticky");
        }
    });

    // ========== رسالة تأكيد إرسال النموذج ==========
    const form = document.querySelector('.contact-form');
    const messageBox = document.getElementById('form-message');

    if (form && messageBox) { // حماية في حالة عدم وجودهم
        form.addEventListener('submit', (e) => {
            setTimeout(() => {
                messageBox.style.display = 'block';
                const currentLang = document.documentElement.lang;
                messageBox.innerHTML = messageBox.getAttribute(`data-${currentLang}`);
            }, 1000);
        });
    }

    // ========== التحكم بالحقول حسب الدور ==========
    const roleSelect = document.getElementById('role');
    const niveauField = document.getElementById('niveauField');
    const specialiteField = document.getElementById('specialiteField');
    const departementField = document.getElementById('departementField');
    const adminKeyField = document.getElementById('adminKeyField');

    if (roleSelect) {
        roleSelect.addEventListener('change', function () {
            niveauField.style.display = 'none';
            specialiteField.style.display = 'none';
            departementField.style.display = 'none';
            adminKeyField.style.display = 'none';

            switch (roleSelect.value) {
                case 'Étudiant':
                    niveauField.style.display = 'block';
                    break;
                case 'Enseignant':
                    specialiteField.style.display = 'block';
                    break;
                case 'Employé':
                    departementField.style.display = 'block';
                    break;
                case 'Admin':
                    adminKeyField.style.display = 'block';
                    break;
            }
        });
    }
});


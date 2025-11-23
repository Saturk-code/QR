// script.js

// Подключаем библиотеку QRCode
function loadQRCodeLibrary() {
    return new Promise((resolve, reject) => {
        if (window.QRCode) {
            resolve();
            return;
        }

        const script = document.createElement('script');

        // Пытаемся загрузить с альтернативного CDN
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';

        script.onload = resolve;
        script.onerror = () => {
            reject(new Error('Не удалось загрузить библиотеку QR-кодов с CDN. Проверьте подключение к интернету, попробуйте загрузку с CDN или локально.'));
        };

        document.head.appendChild(script);
    });
}

document.addEventListener('DOMContentLoaded', async function() {
      try{
        await loadQRCodeLibrary();
      } catch(e) {
        console.error(e);

      }
    }
)


document.addEventListener('DOMContentLoaded', async function() {
    // Загружаем библиотеку QRCode
    try {
        await loadQRCodeLibrary();
    } catch (error) {
        console.error('Failed to load QRCode library:', error);
        alert('Не удалось загрузить библиотеку QR-кодов. Проверьте подключение к интернету.');
        return;
    }

    // Объявляем переменные для элементов DOM
    const qrForm = document.getElementById('qr-form');
    const dataTypeSelect = document.getElementById('data-type');
    const urlInput = document.getElementById('url-input');
    const textInput = document.getElementById('text-input');
    const contactInput = document.getElementById('contact-input');
    const wifiInput = document.getElementById('wifi-input');
    const emailInput = document.getElementById('email-input');
    const qrcodeDiv = document.getElementById('qrcode');
    const downloadBtn = document.getElementById('download-btn');
    const resetBtn = document.getElementById('reset-btn');
    const placeholder = document.getElementById('placeholder');
    const previewContainer = document.querySelector('.preview-container');
    const qrInfo = document.getElementById('qr-info');
    const sizeInfo = document.getElementById('size-info');
    const versionInfo = document.getElementById('version-info');
    const typeInfo = document.getElementById('type-info');
    const errorLevelSelect = document.getElementById('error-level'); // Получаем элемент выбора уровня коррекции ошибок

    let currentQRCode = null;

    // Функция для скрытия всех дополнительных полей ввода
    function hideAllInputs() {
        urlInput.classList.add('hidden');
        textInput.classList.add('hidden');
        contactInput.classList.add('hidden');
        wifiInput.classList.add('hidden');
        emailInput.classList.add('hidden');
    }

    // Функция для отображения выбранного типа ввода
    function showInput(inputId) {
        hideAllInputs();
        document.getElementById(inputId).classList.remove('hidden');
    }

    // Обработчик изменения типа данных
    dataTypeSelect.addEventListener('change', function() {
        const selectedValue = this.value;
        switch (selectedValue) {
            case 'url':
                showInput('url-input');
                break;
            case 'text':
                showInput('text-input');
                break;
            case 'contact':
                showInput('contact-input');
                break;
            case 'wifi':
                showInput('wifi-input');
                break;
            case 'email':
                showInput('email-input');
                break;
            default:
                hideAllInputs();
        }

        // Обновляем информацию о типе
        if (typeInfo) {
            typeInfo.textContent = this.options[this.selectedIndex].text;
        }
    });

    // Изначально скрываем все поля ввода
    hideAllInputs();
    showInput('url-input');

    // Функция для генерации QR-кода
    function generateQRCode(data) {
        // Очищаем предыдущий QR-код
        qrcodeDiv.innerHTML = '';

        // Скрываем плейсхолдер и показываем QR-код
        placeholder.classList.add('hidden');
        previewContainer.classList.add('has-code');
        qrInfo.classList.remove('hidden');

        // Определяем уровень коррекции ошибок из выбранного значения
        let correctLevel;
        switch (errorLevelSelect.value) {
            case 'L':
                correctLevel = QRCode.CorrectLevel.L;
                break;
            case 'M':
                correctLevel = QRCode.CorrectLevel.M;
                break;
            case 'Q':
                correctLevel = QRCode.CorrectLevel.Q;
                break;
            case 'H':
                correctLevel = QRCode.CorrectLevel.H;
                break;
            default:
                correctLevel = QRCode.CorrectLevel.M; // По умолчанию
        }

        // Создаем новый QR-код с использованием библиотеки
        try {
            currentQRCode = new QRCode(qrcodeDiv, {
                text: data,
                width: 256,
                height: 256,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: correctLevel // Используем выбранный уровень коррекции ошибок
            });

            // Активируем кнопку скачивания
            downloadBtn.disabled = false;

            // Обновляем информацию о QR-коде
            if (sizeInfo) sizeInfo.textContent = '256×256px';
            if (versionInfo) {
                // Обновляем информацию об уровне коррекции ошибок
                versionInfo.textContent = errorLevelSelect.options[errorLevelSelect.selectedIndex].text;
            }
            if (typeInfo) {
                typeInfo.textContent = dataTypeSelect.options[dataTypeSelect.selectedIndex].text;
            }
        } catch (error) {
             console.error('Error generating QR Code:', error);
             alert('Произошла ошибка при создании QR-кода. Пожалуйста, проверьте введенные данные.');
             // Возвращаем элементы в исходное состояние
             placeholder.classList.remove('hidden');
             previewContainer.classList.remove('has-code');
             qrInfo.classList.add('hidden');
             downloadBtn.disabled = true;
        }
    }

    // Обработчик отправки формы
    qrForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const dataType = dataTypeSelect.value;
        let qrData = '';

        switch (dataType) {
            case 'url':
                const url = document.getElementById('url').value;
                if (!url) {
                    alert('Пожалуйста, введите URL');
                    return;
                }
                qrData = url.startsWith('http') ? url : 'https://' + url;
                break;
                case 'text':
                const text = document.getElementById('text').value;
                if (!text) {
                    alert('Введите текст!');
                    return;
                }
                qrData = text;
                break;

            case 'contact':
                const name = document.getElementById('name').value;
                const phone = document.getElementById('phone').value;
                const email = document.getElementById('email-contact').value;

                if (!name && !phone && !email) {
                   alert('Заполните хоть что-то!');
                    return;
                }

                qrData = `BEGIN:VCARD\nVERSION:3.0\n`;
                if (name) qrData += `FN:${name}\nN:${name};;;\n`;
                if (phone) qrData += `TEL:${phone}\n`;
                if (email) qrData += `EMAIL:${email}\n`;
                qrData += `END:VCARD`;
                break;
            case 'wifi':
                const ssid = document.getElementById('ssid').value;
                const password = document.getElementById('password').value;
                const encryption = document.getElementById('encryption').value;

                if (!ssid) {
                    alert('Пожалуйста, введите имя сети Wi-Fi');
                    return;
                }

                qrData = `WIFI:S:${ssid};T:${encryption};P:${password};;`;
                break;
            case 'email':
                const emailAddress = document.getElementById('email-address').value;
                const subject = document.getElementById('subject').value;
                const body = document.getElementById('body').value;

                if (!emailAddress) {
                    alert('Пожалуйста, введите email получателя');
                    return;
                }

                qrData = `mailto:${emailAddress}`;
                if (subject || body) {
                    qrData += '?';
                    const params = [];
                    if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
                    if (body) params.push(`body=${encodeURIComponent(body)}`);
                    qrData += params.join('&');
                }
                break;
        }

        if (qrData) {
            generateQRCode(qrData);
        }
    });

    // Обработчик кнопки сброса
    resetBtn.addEventListener('click', function() {
        qrForm.reset();
        hideAllInputs();
        showInput('url-input');

        qrcodeDiv.innerHTML = '';
        placeholder.classList.remove('hidden');
        previewContainer.classList.remove('has-code');
        qrInfo.classList.add('hidden');

        downloadBtn.disabled = true;
        currentQRCode = null;
    });

    // Функция для скачивания QR-кода
    downloadBtn.addEventListener('click', function() {
        if (!currentQRCode) {
            alert('QR-код отсутствует.');
            return;
        }

        const canvas = qrcodeDiv.querySelector('canvas');
        if (canvas) {
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png');
            link.download = 'qrcode.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    });

    // Обработчики для мобильного меню
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    const mobileNavClose = document.getElementById('mobileNavClose');

    mobileMenuBtn.addEventListener('click', () => {
        mobileNav.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    mobileNavClose.addEventListener('click', () => {
        mobileNav.classList.remove('active');
        document.body.style.overflow = '';
    });

    // Закрытие мобильного меню при клике на ссылку
    document.querySelectorAll('.mobile-nav-item').forEach(item => {
        item.addEventListener('click', () => {
            mobileNav.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Quick actions (примеры заполнения полей)
    document.querySelectorAll('.quick-btn').forEach(button => {
        button.addEventListener('click', function() {
            const exampleType = this.dataset.example;

            switch (exampleType) {
                case 'url':
                    dataTypeSelect.value = 'url';
                    showInput('url-input');
                    document.getElementById('url').value = 'https://www.example.com';
                    break;
                case 'text':
                    dataTypeSelect.value = 'text';
                    showInput('text-input');
                    document.getElementById('text').value = 'Пример текста для QR-кода.';
                    break;
                case 'contact':
                    dataTypeSelect.value = 'contact';
                    showInput('contact-input');
                    document.getElementById('name').value = 'Иван Петров';
                    document.getElementById('phone').value = '+79123456789';
                    document.getElementById('email-contact').value = 'ivan.petrov@example.com';
                    break;
            }
        });
    });

    // Функции для скролла
    window.scrollToSection = function(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            const offset = window.innerWidth <= 768 ? 70 : 20;
            const elementPosition = section.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    window.scrollToTop = function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.generateQRCode = function() {
        document.querySelector('.btn-primary').click();
    };
});

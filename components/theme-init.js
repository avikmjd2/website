document.documentElement.classList.remove('no-js');
document.documentElement.classList.add('js-enabled');


if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
}

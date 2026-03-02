const setupNavInteractions = () => {
    const themeToggle = document.getElementById('theme-toggle');

    if (!themeToggle) return;


    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.checked = true;
    }

    themeToggle.addEventListener('change', () => {
        document.body.classList.toggle('dark-mode');
        const mode = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
        localStorage.setItem('theme', mode);
    });
};

const init = () => {
    setupNavInteractions();
    reachEnd();
};

document.addEventListener('DOMContentLoaded', init);

// const createNavbar = () => {
//     const placeholder = document.getElementById('navbar');

//     if (!placeholder) {
//         console.error("Error: Could not find element with id 'navbar'");
//         return;
//     }

//     const navHTML = `
//     <nav class="main-nav">
//         <div class="logo">NAVBAR</div>
//         <ul class="nav-links">
//             <li><a href="index.html">Home</a></li>
//             <li><a href="about.html">About</a></li>
//             <li><a href="projects.html">Projects</a></li>
//         </ul>
//         <div class="nav-actions">
//             <label class="toggle-wrapper">
//                 <input type="checkbox" id="theme-toggle">
//                 <span class="slider"></span>
//             </label>
//         </div>
//     </nav>`;

//     placeholder.innerHTML = navHTML;
//     setupNavInteractions();
// };

// document.addEventListener('DOMContentLoaded', createNavbar);


const navigateTo = (url) => {
    //IMPORTANT DEBUG FOUND: WHEN GOING THROUGH LINKS ONLY THE CONTENT ID CHANGES. IF ONE MUST NEED TO CHANGE NAVBAR IT HAS TO BE INJECTED AGAIN AS ONLY ONE ITS INJECTED WHEN THE PAGE ACTUALLY RELOADS.
    fetch(url)
        .then(response => response.text())
        .then(html => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html')
            const newContent = doc.getElementById("content").innerHTML
            console.log(newContent)
            document.title = doc.title
            document.getElementById('content').innerHTML = newContent;
            window.history.pushState({ path: url }, '', url);
            window.scrollTo(0, 0)
            init()
        })
        .catch(err => console.error('Error loading page:', err));
}

document.addEventListener('click', (e) => {
    if (e.target.tagName === 'A' && e.target.getAttribute('href').endsWith('.html')) {
        e.preventDefault();
        const url = e.target.getAttribute('href');
        navigateTo(url);
    }
});

window.onpopstate = () => {
    navigateTo(window.location.pathname);
};

const reachEnd = () => {

    const end = document.getElementById("page-bottom-reached")

    if (end) {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                console.log("End Reached!");
                navigateTo("/about.html")
            }
        }, { threshold: 1.0 })

        observer.observe(end);
    }
}


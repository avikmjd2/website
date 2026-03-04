# Nav bar tg
```<nav class="main-nav">
        <div class="logo">NAVBAR</div>
        <ul class="nav-links">
            <li><a id="curr-nav" href="index.html">Home</a></li>
            <li><a href="about.html">About</a></li>
            <li><a href="projects.html">Projects</a></li>
        </ul>
        <div class="nav-actions">
            <label class="toggle-wrapper">
                <input type="checkbox" id="theme-toggle">
                <span class="slider"></span>
            </label>
        </div>
    </nav>
```
# Toast tag

```
const updateNavBar = (nw)=>{
    const allLinks = document.querySelectorAll(".nav-links a")
    allLinks.forEach(link=>{
        if(link.getAttribute("href")===nw)
            link.id = "curr-nav";
        else
            link.removeAttribute("id")
    })

}
```
```
<div id="scroll-toast" class="toast-hidden">
    <span>Resume where you left off?</span>
    <div class="toast-buttons">
        <button id="toast-yes">Yes</button>
        <button id="toast-no">✕</button>
    </div>
</div>
```
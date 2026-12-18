export class Achievement
{
    constructor(title,desc,year,link,kind)
    {
        this.title = title;
        this.desc = desc;
        this.year = year;
        this.link = link || "";
        this.kind = kind || "";
    }

    createHTML() 
    {
        // one column of the highlights strip: dateline, title, description
        const newCard = document.createElement('article');
        newCard.classList.add("hl-item");
        newCard.innerHTML = `
        <div class="hl-meta">
            <span class="hl-year">${this.year}</span>
            ${this.kind!==""?`<span class="hl-kind">${this.kind}</span>`:""}
        </div>
        <h3 class="hl-title">${this.title}</h3>
        <p class="hl-desc">${this.desc}</p>
        ${this.link!==""?`<a class="hl-link" href="${this.link}" target="_blank" rel="noopener noreferrer">Read more</a>`:""}
        `
        
        return(newCard);
    }

    render(container)
    {
        const parentCard = document.getElementById(container);
        if(!parentCard) return;

        parentCard.appendChild(this.createHTML());
    }
}

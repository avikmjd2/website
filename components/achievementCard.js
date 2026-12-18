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
        newCard.classList.add("highlightCard");
        newCard.innerHTML = `
        <div class="highlightMeta">
            <span class="highlightYear">${this.year}</span>
            ${this.kind!==""?`<span class="highlightKind">${this.kind}</span>`:""}
        </div>
        <h3 class="highlightTitle">${this.title}</h3>
        <p class="highlightDesc">${this.desc}</p>
        ${this.link!==""?`<a class="highlightLink" href="${this.link}" target="_blank" rel="noopener noreferrer">Read more</a>`:""}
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

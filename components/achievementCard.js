export class Achievement
{
    constructor(title,desc,year,link)
    {
        this.title = title;
        this.desc = desc;
        this.year = year;
        this.link = link || "";
    }

    createHTML() 
    {
        const newCard = document.createElement('div');
        newCard.classList.add("card");
        newCard.setAttribute("tabindex", "0");
        newCard.innerHTML = `
        <div class="achievementTitle"> ${this.title} </div>
        <p class="achievementDesc">${this.desc}</p>
        ${this.link!==""?`<a href="${this.link}">LINK</a>`:""}
        <div class="acheivement-year">${this.year}</div>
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
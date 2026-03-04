export class ProjectCard
{
    constructor(title, description, image, link, tech_stack)
    {
        this.title = title;
        this.description = description;
        this.link = link;
        this.image = image;
        this.tech_stack = tech_stack || []
    }

    createHTML()
    {
        const card = document.createElement('div');
        card.className = 'project-card'
        const tagsHTML = this.tech_stack.map(tech => `<span class="tag"> ${tech} </span>`).join('');
        card.innerHTML = `
        <h1 class= "section-title">${this.title}</h1>
        <p>${this.description}</p>
        <div class="card-tags">
                    ${tagsHTML}
         </div>
        `;
        
        return(card)
    }

    render(contid)
    {
        const container = document.getElementById(contid);
        if(container)
            container.appendChild(this.createHTML())
    }
}
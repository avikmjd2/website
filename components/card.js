export class ProjectCard
{
    constructor(title, description, image, link, tech_stack,motivation, tradeoffs, reflection)
    {
        this.title = title;
        this.description = description;
        this.link = link;
        this.image = image;
        this.tech_stack = tech_stack || []
        this.motivation = motivation || "Motivation details coming soon...";
        this.tradeoffs = tradeoffs || "Architecture and tradeoffs...";
        this.reflection = reflection || "Looking back on this project...";
    }

    createHTML()
    {
        const card = document.createElement('div');
        card.className = 'project-card'
        
        // We are avoiding the old method of adding event listerner to all the cards. We will add lister directly to its parent that is projct-list
        // card.addEventListener('click', () => {
        //     card.classList.toggle('is-flipped');
        // })
        const tagsHTML = this.tech_stack.map(tech => `<span class="tag"> ${tech} </span>`).join('');
        card.innerHTML = `

        <div class="card-inner">
        <div class="card-front">
        <h1 class= "section-title">${this.title}</h1>
        <p>${this.description}</p>
        <div class="card-tags">
            ${tagsHTML}
            </div>
            <div class="flip-hint">↻ Tap to flip</div>
            
            </div>
            <div class="card-back">
                    <h3 class="back-subtitle">Why I Built It</h3>
                    <p>${this.motivation}</p>
                    
                    <h3 class="back-subtitle">Tradeoffs</h3>
                    <p>${this.tradeoffs}</p>
                    
                    <h3 class="back-subtitle">Looking Back</h3>
                    <p>${this.reflection}</p>
                    
                    <div class="flip-hint">↻ Tap to close</div>
                    </div>
        </div>
        `;
        
        return(card)
    }

    render(contid,index=0)
    {
        const container = document.getElementById(contid);
        if(container)
        {
            // container.appendChild(this.createHTML())
            const htmlMake = this.createHTML();

            htmlMake.classList.add('stagger-pop');
            htmlMake.style.animationDelay = `${index * 80}ms`;
            container.appendChild(htmlMake);

        }
    }
}
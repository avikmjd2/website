export class ProjectCard
{
    constructor(title, description, image, link, tech_stack,motivation, tradeoffs, reflection, id, featured)
    {
        this.id = id;
        this.featured = featured || false;   // "featured": true in projects.json -> wide card
        this.title = title;
        this.description = description;
        this.link = link;
        this.image = image;
        this.tech_stack = tech_stack || []
        // all optional: a missing one just isn't shown on the back of the card
        this.motivation = motivation || "";
        this.tradeoffs = tradeoffs || "";
        this.reflection = reflection || "";
    }

    createHTML()
    {
        const card = document.createElement('div');
        card.className = 'project-card';
        if (this.featured) card.classList.add('featured');
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-expanded', 'false');
        card.setAttribute('aria-label', `Project: ${this.title}. Press Enter or Space to view details.`);
        if (this.id !== undefined) card.dataset.projectId = this.id;

        // panel mode opens a detail panel instead of flipping
        const isPanel = window.getSetting('projectView') === 'panel';
        const hintText = isPanel ? '↗ View details' : '↻ Tap to flip';
        const githubIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-github"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>`;
        
        // We are avoiding the old method of adding event listerner to all the cards. We will add lister directly to its parent that is projct-list
        // card.addEventListener('click', () => {
        //     card.classList.toggle('is-flipped');
        // })
        const tagsHTML = this.tech_stack.map(tech => `<span class="tag"> ${tech} </span>`).join('');

        // no repo link (eg hardware projects) -> no github icon at all
        const linkHTML = this.link ? `
                <div class="link-text">
                    <a class="github" href="${this.link}" aria-label="View source on GitHub (opens in new tab)" target="_blank" rel="noopener noreferrer">
                        ${githubIcon}
                    </a>
                </div>` : '';

        // back of the card: only the sections this project actually has
        const backSectionsHTML = [
            ["Why I Built It", this.motivation],
            ["Tradeoffs", this.tradeoffs],
            ["Looking Back", this.reflection],
        ]
            .filter(([, text]) => text)
            .map(([heading, text]) => `
                    <h3 class="back-subtitle">${heading}</h3>
                    <p>${text}</p>`)
            .join('');

        card.innerHTML = `

        <div class="card-inner">
        <div class="card-front">
        <h1 class= "section-title">${this.title}</h1>
        <p>${this.description}</p>
        <div class="card-tags">
            ${tagsHTML}
            </div>
            <div class="wrapper">
                ${linkHTML}
                <div class="flip-hint">${hintText}</div>
            </div>
            
            </div>
            <div class="card-back">
                    ${backSectionsHTML}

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
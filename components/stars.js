export function stars()
{
    const cont = document.body;
    let container = document.getElementById("star-container");
    let starCount = 200;
    let i=0;
    
    if(!container)
    {
        container = document.createElement("div");
        container.id = "star-container"
        cont.appendChild(container);

    }
    else
    {
        i = container.childElementCount;
    }
    // if(!container) return;

    for(;i<starCount;i++)
    {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = `${Math.random() * 100}vw`;
        star.style.top = `${Math.random() * 100}vh`;

        const size = Math.random() * 2 + 1;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;

        star.style.animationDuration = `${Math.random() * 4 + 2}s`;
        star.style.animationDelay = `${Math.random() * 5}s`;

        container.appendChild(star);
    }
}
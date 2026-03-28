export class TypeWriter
{
    constructor(element,config)
    {
        this.element =element;
        this.strings = config.strings || [];
        this.typingSpeed = config.typingSpeed || 150;
        this.eraseSpeed = config.eraseSpeed || 100;
        this.pauseDuration = config.pauseDuration || 2000;

        this.currentStringIndex = 0;
        this.currentText = '';
        this.isErasing = false;

        this._timeOutId = null;

        // Initialize ARIA attributes for the typewriter container
        this.element.setAttribute('aria-live', 'polite');
        this.element.setAttribute('aria-atomic', 'true');

        this.type();

    }

    type()
    {
        const stringType = this.strings[this.currentStringIndex];

        if(this.isErasing)
        {
            this.currentText = stringType.substring(0, this.currentText.length - 1);
        }
        else
            this.currentText = stringType.substring(0, this.currentText.length + 1);

        this.element.innerHTML = `<span class="typed-text" aria-hidden="true">${this.currentText}</span><span class="visually-hidden">${stringType}</span>`;

        let change;
        if(this.isErasing)
            change = this.eraseSpeed;
        else
            change = this.typingSpeed;

        if(!this.isErasing && this.currentText === stringType)
        {
            change=this.pauseDuration;
            this.isErasing=true;
        }
        else if(this.isErasing && this.currentText === '')
        {
            this.isErasing = false;
            this.currentStringIndex = (this.currentStringIndex + 1) % this.strings.length;
            change = 500;
        }

        this._timeoutId = setTimeout(() => this.type(), change);
    }


    destroy() 
    {
        clearTimeout(this._timeoutId);
    }
}
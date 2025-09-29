/**
 * resizer.js
 * Este módulo gestiona un recuadro de redimensionamiento visual que se superpone
 * a cualquier elemento seleccionado, permitiendo modificar su ancho y alto.
 * VERSIÓN SIMPLIFICADA: Solo con manejadores laterales.
 */
(function() {
    'use strict';
    window.EditorTools = window.EditorTools || {};

    class ResizerManager {
        constructor(options) {
            this.historyManager = options.historyManager;
            this.propertiesPanel = options.propertiesPanel;
            this.resizerBox = this._createResizerBox();
            
            this.isResizing = false;
            this.currentElement = null;
            this.currentHandle = null;
            this.originalRect = {};
            this.originalMouse = {};
            
            this.resize = this.resize.bind(this);
            this.stopResize = this.stopResize.bind(this);
        }
        
        /**
         * Crea e inyecta el HTML del recuadro de redimensión si no existe.
         * @private
         */
        _createResizerBox() {
            let box = document.getElementById('resizer-box');
            if (box) {
                // Si ya existe, nos aseguramos de que tenga la estructura correcta
                box.innerHTML = '';
            } else {
                box = document.createElement('div');
                box.id = 'resizer-box';
                box.style.display = 'none';
                document.body.appendChild(box);
            }

            // ✅ HTML MODIFICADO: Se eliminaron los manejadores de las esquinas.
            const boxHTML = `
                <div class="resizer-handle top-center"></div>
                <div class="resizer-handle bottom-center"></div>
                <div class="resizer-handle left-center"></div>
                <div class="resizer-handle right-center"></div>
            `;
            box.innerHTML = boxHTML;
            
            box.querySelectorAll('.resizer-handle').forEach(handle => {
                handle.addEventListener('mousedown', this.startResize.bind(this));
            });
            
            return box;
        }

        /**
         * Muestra y posiciona el recuadro sobre un elemento.
         * @param {HTMLElement} element El elemento a redimensionar.
         */
        show(element) {
            if (!element) {
                this.hide();
                return;
            }
            this.currentElement = element;
            const rect = this.currentElement.getBoundingClientRect();
            
            this.resizerBox.style.left = `${rect.left + window.scrollX}px`;
            this.resizerBox.style.top = `${rect.top + window.scrollY}px`;
            this.resizerBox.style.width = `${rect.width}px`;
            this.resizerBox.style.height = `${rect.height}px`;
            this.resizerBox.style.display = 'block';
        }

        /**
         * Oculta el recuadro de redimensión.
         */
        hide() {
            this.currentElement = null;
            this.resizerBox.style.display = 'none';
        }

        /**
         * Inicia el proceso de redimensionamiento.
         * @param {MouseEvent} e El evento de mousedown.
         */
        startResize(e) {
            e.preventDefault();
            e.stopPropagation();
            
            this.isResizing = true;
            this.currentHandle = e.target;
            this.originalRect = this.currentElement.getBoundingClientRect();
            this.originalMouse = { x: e.clientX, y: e.clientY };
            
            document.addEventListener('mousemove', this.resize);
            document.addEventListener('mouseup', this.stopResize, { once: true });
        }

        /**
         * Calcula y aplica el nuevo tamaño durante el arrastre.
         * @param {MouseEvent} e El evento de mousemove.
         */
        resize(e) {
            if (!this.isResizing) return;
            
            const dx = e.clientX - this.originalMouse.x;
            const dy = e.clientY - this.originalMouse.y;
            let newWidth = this.originalRect.width;
            let newHeight = this.originalRect.height;

            // ✅ LÓGICA MODIFICADA: Simplificada para manejar solo los 4 lados.
            if (this.currentHandle.classList.contains('right-center')) {
                newWidth = this.originalRect.width + dx;
            }
            if (this.currentHandle.classList.contains('left-center')) {
                newWidth = this.originalRect.width - dx;
            }
            if (this.currentHandle.classList.contains('bottom-center')) {
                newHeight = this.originalRect.height + dy;
            }
            if (this.currentHandle.classList.contains('top-center')) {
                newHeight = this.originalRect.height - dy;
            }
            
            if (newWidth > 20) this.currentElement.style.width = `${newWidth}px`;
            if (newHeight > 20) this.currentElement.style.height = `${newHeight}px`;

            this.show(this.currentElement);
        }

        /**
         * Finaliza el proceso de redimensionamiento.
         */
        stopResize() {
            this.isResizing = false;
            document.removeEventListener('mousemove', this.resize);
            
            if (this.historyManager) this.historyManager.saveState();
            if (this.propertiesPanel) this.propertiesPanel.show(this.currentElement);
        }
    }

    window.EditorTools.ResizerManager = ResizerManager;
})();

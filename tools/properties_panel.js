/**
 * properties_panel.js
 * Gestiona la visualización de las propiedades de un elemento en su panel dedicado.
 * Se encarga de renderizar el análisis generado por analysis_engine.js.
 */
(function() {
    'use strict';
    window.EditorTools = window.EditorTools || {};

    class PropertiesPanelManager {
        constructor(options) {
            this.panelCodigo = options.panelCodigo;
            this.contenidoCodigo = options.contenidoCodigo;
            this.analysisContainer = options.analysisContainer;
            this.codigoHtmlToggle = options.codigoHtmlToggle;
            this.elementAnalysisToggle = options.elementAnalysisToggle;
            this.codigoHtmlPre = document.getElementById('codigo-html-pre');
        }

        init() {
            this.codigoHtmlToggle.addEventListener('click', (e) => {
                this.codigoHtmlPre.classList.toggle('hidden');
                e.currentTarget.querySelector('svg').classList.toggle('-rotate-90', this.codigoHtmlPre.classList.contains('hidden'));
            });

            this.elementAnalysisToggle.addEventListener('click', (e) => {
                this.analysisContainer.classList.toggle('hidden');
                e.currentTarget.querySelector('svg').classList.toggle('-rotate-90', this.analysisContainer.classList.contains('hidden'));
            });
        }

        show(element) {
            if (!element || !window.EditorTools?.analyzeElement) return;
            
            const escapedHtml = element.outerHTML.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            this.contenidoCodigo.innerHTML = escapedHtml;
            this.analysisContainer.innerHTML = '';
            
            const elementsToAnalyze = [element, ...Array.from(element.querySelectorAll('*'))];
            
            elementsToAnalyze.forEach((el, index) => {
                // --- MODIFICACIÓN CLAVE ---
                // Ahora obtenemos tanto los datos como la configuración para mostrarlos.
                const { analysisData, displayConfig } = window.EditorTools.analyzeElement(el);
                
                // Lógica para saltar elementos vacíos (ahora más precisa)
                const hasContent = displayConfig.some(config => {
                    const data = analysisData[config.key];
                    return data && (Array.isArray(data) ? data.length > 0 : Object.keys(data).length > 0);
                });
                if (!hasContent) return;

                const elementBlock = document.createElement('div');
                const title = document.createElement('h6');
                title.className = `font-bold font-mono text-gray-800 bg-gray-100 p-1 rounded-md w-full ${index > 0 ? 'mt-3' : ''}`;
                title.textContent = `<${analysisData.tagName}>`;
                elementBlock.appendChild(title);
                
                const createSection = (titleText, items, isTable = true) => {
                    // ... (La función createSection interna no necesita cambios) ...
                    if (!items || Object.keys(items).length === 0) return;
                    const subTitle = document.createElement('p');
                    subTitle.className = 'text-xs font-semibold text-gray-500 mt-2';
                    subTitle.textContent = titleText;
                    elementBlock.appendChild(subTitle);
                    if (isTable) {
                        const table = document.createElement('table');
                        table.className = 'w-full mt-1';
                        const tbody = table.createTBody();
                        items.forEach(item => {
                            const row = tbody.insertRow();
                            row.insertCell().textContent = item.name || item.property;
                            row.cells[0].className = 'w-1/2 text-gray-500 pr-2 align-top break-all';
                            
                            const valueCell = row.insertCell();
                            valueCell.className = 'w-1/2 font-medium break-all';
                            valueCell.appendChild(document.createTextNode(item.value));

                            if (titleText === 'Estilos Tailwind' && window.EditorTools.getComputedCssForTailwindClass) {
                                const computedCss = window.EditorTools.getComputedCssForTailwindClass(item.className, el);
                                if (computedCss) {
                                    valueCell.appendChild(document.createTextNode(' '));
                                    const cssBadge = document.createElement('span');
                                    cssBadge.textContent = computedCss;
                                    cssBadge.className = 'bg-green-100 text-green-800 text-xs font-mono px-2 py-0.5 rounded-md ml-1';
                                    valueCell.appendChild(cssBadge);
                                }
                            }
                        });
                        elementBlock.appendChild(table);
                    } else {
                        const div = document.createElement('div');
                        div.className = 'flex flex-wrap gap-1 mt-1';
                        items.forEach(item => {
                            const span = document.createElement('span');
                            span.className = 'bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded-full text-xs';
                            span.textContent = item;
                            div.appendChild(span);
                        });
                        elementBlock.appendChild(div);
                    }
                };
                
                // --- BUCLE PRINCIPAL MODIFICADO ---
                // Iteramos sobre la configuración recibida, no sobre una lista fija.
                displayConfig.forEach(config => {
                    let items = analysisData[config.key];
                    // Convertimos objetos a arrays para que createSection funcione.
                    if (config.isObject) {
                        items = Object.entries(items).map(([p, v]) => ({ property: p, value: v }));
                    }
                    createSection(config.title, items, config.isTable);
                });

                this.analysisContainer.appendChild(elementBlock);
            });

            if (this.analysisContainer.children.length === 0) {
                this.analysisContainer.innerHTML = '<p class="text-center text-gray-400 italic">No se encontraron detalles analizables.</p>';
            }
            
            this.panelCodigo.classList.remove('hidden', 'panel-compactado');
            this.panelCodigo.querySelector('.panel-toggle-btn').textContent = '-';
            document.getElementById('codigo-html-content').classList.remove('hidden');
            this.codigoHtmlToggle.querySelector('svg').classList.remove('-rotate-90');
            this.analysisContainer.classList.remove('hidden');
            this.elementAnalysisToggle.querySelector('svg').classList.remove('-rotate-90');
        }
    }

    window.EditorTools.PropertiesPanelManager = PropertiesPanelManager;
})();
import { LightningElement, api } from 'lwc';

export default class TopCollections extends LightningElement {
    @api collections = [];

    handleCollectionClick(event) {
        this.dispatchEvent(new CustomEvent('collectionselect', {
            detail: { label: event.currentTarget.dataset.label }
        }));
    }
}
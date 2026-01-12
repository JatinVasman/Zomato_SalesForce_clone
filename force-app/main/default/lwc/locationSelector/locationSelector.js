import { LightningElement, api } from 'lwc';

export default class LocationSelector extends LightningElement {
    @api cities = [];

    handleCityClick(event) {
        this.dispatchEvent(new CustomEvent('cityselect', {
            detail: { city: event.currentTarget.dataset.city }
        }));
    }
}

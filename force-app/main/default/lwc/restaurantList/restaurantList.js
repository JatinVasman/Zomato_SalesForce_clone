import { LightningElement, api } from 'lwc';

export default class RestaurantList extends LightningElement {
    @api restaurants = [];
    @api selectedCity = '';
    @api selectedCollection = '';
    @api showVegOnly = false;

    handleRestaurantClick(event) {
        this.dispatchEvent(new CustomEvent('restaurantclick', {
            detail: { restaurantId: event.detail.restaurantId }
        }));
    }

    handleVegFilterChange(event) {
        this.dispatchEvent(new CustomEvent('vegfilterchange', {
            detail: { checked: event.target.checked }
        }));
    }

    get sectionTitle() {
        if (this.selectedCollection) {
            return `${this.selectedCollection} Restaurants in ${this.selectedCity}`;
        }
        return `All Restaurants in ${this.selectedCity}`;
    }
}
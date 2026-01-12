import { LightningElement, api } from 'lwc';

export default class RestaurantCard extends LightningElement {
    @api restaurant;

    handleClick() {
        this.dispatchEvent(new CustomEvent('restaurantclick', {
            detail: { restaurantId: this.restaurant.Id }
        }));
    }
}

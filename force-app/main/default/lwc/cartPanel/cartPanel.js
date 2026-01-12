import { LightningElement, api } from 'lwc';

export default class CartPanel extends LightningElement {
    @api cart = [];

    handleIncreaseQty(event) {
        this.dispatchEvent(new CustomEvent('increaseqty', {
            detail: { id: event.target.dataset.id }
        }));
    }

    handleDecreaseQty(event) {
        this.dispatchEvent(new CustomEvent('decreaseqty', {
            detail: { id: event.target.dataset.id }
        }));
    }

    handleRemoveFromCart(event) {
        this.dispatchEvent(new CustomEvent('removefromcart', {
            detail: { id: event.target.dataset.id }
        }));
    }

    get total() {
        return this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    }

    get hasItems() {
        return this.cart && this.cart.length > 0;
    }
}

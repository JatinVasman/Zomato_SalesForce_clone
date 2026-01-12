import { LightningElement, api } from 'lwc';

export default class MenuList extends LightningElement {
    @api menuItems = [];
    @api restaurant = {};
    @api cart = [];

    menuSearch = '';
    selectedPriceSort = '';
    vegOnly = false;

    priceOptions = [
        { label: 'Price: Low to High', value: 'lowToHigh' },
        { label: 'Price: High to Low', value: 'highToLow' }
    ];

    // ================= EVENT HANDLERS =================

    handleMenuSearch(event) {
        this.menuSearch = event.target.value.toLowerCase();
    }

    handlePriceSort(event) {
        this.selectedPriceSort = event.detail.value;
    }

    handleVegToggle(event) {
        this.vegOnly = event.detail.checked;
    }

    handleAddToCart(event) {
        const itemId = event.target.dataset.id;
        const item = this.menuItems.find(m => m.Id === itemId);
        
        this.dispatchEvent(new CustomEvent('addtocart', {
            detail: {
                id: item.Id,
                name: item.Name,
                price: item.Price__c,
                isVeg: item.Is_Veg__c,
                image: item.Image_URL__c
            }
        }));
    }

    handleIncrease(event) {
        const id = event.target.dataset.id;
        this.dispatchEvent(new CustomEvent('increaseqty', {
            detail: { id }
        }));
    }

    handleDecrease(event) {
        const id = event.target.dataset.id;
        this.dispatchEvent(new CustomEvent('decreaseqty', {
            detail: { id }
        }));
    }

    handleBackClick() {
        this.dispatchEvent(new CustomEvent('backclick'));
    }

    // ================= GETTERS =================

    get cartItemCount() {
        return this.cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    get filteredMenuItems() {
        let items = [...this.menuItems];

        // Apply search filter
        if (this.menuSearch) {
            items = items.filter(item =>
                item.Name.toLowerCase().includes(this.menuSearch)
            );
        }

        // Apply veg filter
        if (this.vegOnly) {
            items = items.filter(item => item.Is_Veg__c);
        }

        // Apply price sorting
        if (this.selectedPriceSort === 'lowToHigh') {
            items.sort((a, b) => a.Price__c - b.Price__c);
        } else if (this.selectedPriceSort === 'highToLow') {
            items.sort((a, b) => b.Price__c - a.Price__c);
        }

        // Add cart state to each item
        return items.map(item => {
            const cartItem = this.cart.find(c => c.id === item.Id);
            return {
                ...item,
                inCart: !!cartItem,
                quantity: cartItem ? cartItem.quantity : 0
            };
        });
    }

    get hasMenuItems() {
        return this.filteredMenuItems && this.filteredMenuItems.length > 0;
    }
}

import { LightningElement, wire } from 'lwc';
import getCities from '@salesforce/apex/ZomatoCityController.getCities';
import getTopCollections from '@salesforce/apex/ZomatoRestaurantController.getTopCollections';
import getRestaurants from '@salesforce/apex/ZomatoRestaurantController.getRestaurants';
import getMenuItems from '@salesforce/apex/ZomatoMenuController.getMenuItems';

export default class ZomatoHome extends LightningElement {

    // ================= STATE MANAGEMENT =================
    cities = [];
    selectedCity = '';
    collections = [];

    restaurants = [];
    allRestaurants = [];
    selectedRestaurant = null;
    selectedCollection = '';

    menuItems = [];
    showMenu = false;
    showCheckout = false;

    searchKey = '';
    showVegOnly = false;

    cart = [];
    menuMap = {}; // restaurantId -> [menu item names]

    // ================= WIRE ADAPTERS =================

    @wire(getCities)
    wiredCities({ data, error }) {
        if (data) {
            this.cities = data.map(city => ({
                name: city,
                image: `/resource/city_${city.toLowerCase()}`
            }));
        } else if (error) {
            console.error(error);
        }
    }

    @wire(getTopCollections, { city: '$selectedCity' })
    wiredCollections({ data, error }) {
        if (data) {
            this.collections = data.map(label => ({
                label,
                image: `/resource/collection_${label.toLowerCase().replace(/\s+/g, '_')}`
            }));
        } else if (error) {
            console.error(error);
        }
    }

    // ================= NAVIGATION HANDLERS =================

    handleCitySelect(event) {
        this.selectedCity = event.detail.city;
        this.selectedCollection = '';
        this.fetchAllRestaurants();
    }

    handleBackToCities() {
        this.selectedCity = '';
        this.selectedCollection = '';
        this.restaurants = [];
        this.allRestaurants = [];
        this.showMenu = false;
        this.menuItems = [];
    }

    handleBackToRestaurants() {
        this.showMenu = false;
        this.menuItems = [];
    }

    handleCartClick() {
        this.showCheckout = true;
    }

    handleBackFromCheckout() {
        this.showCheckout = false;
    }

    handlePlaceOrder(event) {
        const { customer, cart, total } = event.detail;
        
        // Here you would typically:
        // 1. Create Order record in Salesforce
        // 2. Process payment
        // 3. Send confirmation email
        
        alert(`Order placed successfully!\nTotal: ₹${total}\nThank you, ${customer.name}!`);
        
        // Clear cart and go back
        this.cart = [];
        this.showCheckout = false;
    }

    // ================= COLLECTION HANDLERS =================

    handleCollectionSelect(event) {
        this.selectedCollection = event.detail.label;
        this.applyFilters();
    }

    // ================= RESTAURANT HANDLERS =================

    handleRestaurantClick(event) {
        const restaurantId = event.detail.restaurantId;
        this.selectedRestaurant = this.restaurants.find(
            r => r.Id === restaurantId
        );
        this.fetchMenuItems(restaurantId);
    }

    handleVegFilterChange(event) {
        this.showVegOnly = event.detail.checked;
        this.applyFilters();
    }

    handleSearchChange(event) {
        this.searchKey = event.target.value.toLowerCase();

        this.restaurants = this.allRestaurants.filter(res => {
            const restaurantMatch = res.Name.toLowerCase().includes(this.searchKey);
            const menuMatch = this.menuMap[res.Id]?.some(menuName =>
                menuName.includes(this.searchKey)
            );
            return restaurantMatch || menuMatch;
        });

        if (this.selectedCollection || this.showVegOnly) {
            this.applyFilters();
        }
    }

    // ================= CART HANDLERS =================

    handleAddToCart(event) {
        const { id, name, price, isVeg, image } = event.detail;
        const existingItem = this.cart.find(item => item.id === id);

        if (existingItem) {
            existingItem.quantity += 1;
            this.cart = [...this.cart];
        } else {
            this.cart = [
                ...this.cart,
                { id, name, price, isVeg, image, quantity: 1 }
            ];
        }
    }

    handleIncreaseQty(event) {
        const id = event.detail.id;
        this.cart = this.cart.map(item =>
            item.id === id ? { ...item, quantity: item.quantity + 1 } : item
        );
    }

    handleDecreaseQty(event) {
        const id = event.detail.id;
        this.cart = this.cart
            .map(item =>
                item.id === id ? { ...item, quantity: item.quantity - 1 } : item
            )
            .filter(item => item.quantity > 0);
    }

    handleRemoveFromCart(event) {
        const id = event.detail.id;
        this.cart = this.cart.filter(item => item.id !== id);
    }

    // ================= DATA FETCHING =================

    async fetchAllRestaurants() {
        try {
            const result = await getRestaurants({
                city: this.selectedCity,
                isVeg: null,
                isTop: null
            });

            const mapped = result.map(r => ({
                ...r,
                vegClass: r.Is_Veg__c ? 'veg-badge' : 'nonveg-badge',
                vegLabel: r.Is_Veg__c ? 'VEG' : 'NON-VEG'
            }));

            this.allRestaurants = mapped;
            this.restaurants = mapped;

            await this.preloadMenus();
        } catch (error) {
            console.error(error);
        }
    }

    async preloadMenus() {
        this.menuMap = {};
        for (let res of this.allRestaurants) {
            try {
                const items = await getMenuItems({ restaurantId: res.Id });
                this.menuMap[res.Id] = items.map(i => i.Name.toLowerCase());
            } catch (error) {
                console.error('Error loading menu for', res.Name, error);
                this.menuMap[res.Id] = [];
            }
        }
    }

    fetchMenuItems(restaurantId) {
        getMenuItems({ restaurantId })
            .then(result => {
                this.menuItems = result.map(item => ({
                    ...item,
                    vegClass: item.Is_Veg__c ? 'veg-badge' : 'nonveg-badge',
                    vegLabel: item.Is_Veg__c ? 'VEG' : 'NON-VEG'
                }));
                this.showMenu = true;
            })
            .catch(error => {
                console.error(error);
            });
    }

    // ================= FILTERING LOGIC =================

    applyFilters() {
        let filtered = [...this.allRestaurants];

        if (this.selectedCollection) {
            filtered = filtered.filter(r =>
                r.Collection_Label__c &&
                r.Collection_Label__c.trim().toLowerCase() ===
                this.selectedCollection.trim().toLowerCase()
            );
        }

        if (this.showVegOnly) {
            filtered = filtered.filter(r => r.Is_Veg__c);
        }

        if (this.searchKey) {
            filtered = filtered.filter(r =>
                r.Name.toLowerCase().includes(this.searchKey)
            );
        }

        this.restaurants = filtered;
    }

    // ================= GETTERS =================

    get showHome() {
        return !this.selectedCity;
    }

    get showCitySelected() {
        return !!this.selectedCity;
    }

    get filteredRestaurants() {
        return this.restaurants;
    }

    get cartItemCount() {
        return this.cart.reduce((sum, item) => sum + item.quantity, 0);
    }
}

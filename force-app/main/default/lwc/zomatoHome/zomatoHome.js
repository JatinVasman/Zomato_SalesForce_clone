import { LightningElement, wire } from 'lwc';
import getCities from '@salesforce/apex/ZomatoController.getCities';
import getTopCollections from '@salesforce/apex/ZomatoController.getTopCollections';
import getRestaurants from '@salesforce/apex/ZomatoController.getRestaurants';
import getMenuItems from '@salesforce/apex/ZomatoController.getMenuItems';

export default class ZomatoHome extends LightningElement {

    cities = [];
    selectedCity = '';
    collections = [];

    restaurants = [];
    allRestaurants = [];  // Store all restaurants for filtering
    selectedRestaurant = null;

    selectedCollection = '';

    menuItems = [];
    showMenu = false;

    searchKey = '';
    showVegOnly = false;
    /* ------------------ DATA ------------------ */

    @wire(getCities)
    wiredCities({ data, error }) {
        if (data) {
            this.cities = data.map(city => ({
                name: city,
                image: this.getCityImage(city)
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

    /* ------------------ ACTIONS ------------------ */

   handleCityClick(event) {
    this.selectedCity = event.currentTarget.dataset.city;

    // reset collection state
    this.selectedCollection = '';

    // load all restaurants for this city
    this.fetchAllRestaurants();
}


    handleCollectionClick(event) {
        const label = event.currentTarget.dataset.label;
        this.selectedCollection = label;
        // Filter happens via computed property filteredRestaurants
    }


  handleBackToCollections() {
        // Clear collection filter to show all restaurants again
        this.selectedCollection = '';
    }


    handleBackToCities() {
        this.selectedCity = '';
        this.selectedCollection = '';
        this.restaurants = [];
        this.allRestaurants = [];
    }

    handleRestaurantClick(event) {
    const restaurantId = event.currentTarget.dataset.id;

    this.selectedRestaurant = this.restaurants.find(
        r => r.Id === restaurantId
    );

    this.fetchMenuItems(restaurantId);
    }

    handleBackToRestaurants() {
    this.showMenu = false;
    this.menuItems = [];
    }
    
    fetchAllRestaurants() {
        getRestaurants({
            city: this.selectedCity,
            isVeg: null,
            isTop: null
        })
        .then(result => {
            this.restaurants = result.map(r => ({
                ...r,
                vegClass: r.Is_Veg__c ? 'veg-badge' : 'nonveg-badge',
                vegLabel: r.Is_Veg__c ? 'VEG' : 'NON-VEG'
            }));
            this.allRestaurants = [...this.restaurants];
        })
        .catch(error => {
            console.error(error);
        });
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


    /* ------------------ HELPERS ------------------ */

    getCityImage(city) {
        return `/resource/city_${city.toLowerCase()}`;
    }

    get showHome() {
        return !this.selectedCity;
    }

    get showCitySelected() {
        return !!this.selectedCity;
    }

    get filteredRestaurants() {
        if (!this.selectedCollection) {
            return this.restaurants;
        }
        return this.restaurants.filter(r =>
            r.Collection_Label__c &&
            r.Collection_Label__c.trim().toLowerCase() ===
            this.selectedCollection.trim().toLowerCase()
        );
    }
    


}

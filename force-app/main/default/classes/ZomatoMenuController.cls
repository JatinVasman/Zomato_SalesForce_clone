public with sharing class ZomatoMenuController {

    /**
     * Retrieves menu items for a specific restaurant.
     * @param restaurantId The ID of the restaurant
     * @return List of Menu_Item__c records available for the restaurant
     */
    @AuraEnabled(cacheable=true)
    public static List<Menu_Item__c> getMenuItems(Id restaurantId) {
        List<Menu_Item__c> menuItems = new List<Menu_Item__c>();

        for (Restaurant_Menu_Item__c rmi : [
            SELECT
                Menu_Item__r.Id,
                Menu_Item__r.Name,
                Menu_Item__r.Price__c,
                Menu_Item__r.Is_Veg__c,
                Menu_Item__r.Image_URL__c
            FROM Restaurant_Menu_Item__c
            WHERE Restaurant__c = :restaurantId
              AND Available__c = TRUE
        ]) {
            menuItems.add(rmi.Menu_Item__r);
        }

        return menuItems;
    }
}

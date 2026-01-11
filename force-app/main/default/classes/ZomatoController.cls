public with sharing class ZomatoController {

    /* -----------------------------------
       1) Get available cities
    ----------------------------------- */
    @AuraEnabled(cacheable=true)
    public static List<String> getCities() {
        List<String> cities = new List<String>();

        for (AggregateResult ar : [
            SELECT City__c city
            FROM Restaurant__c
            WHERE City__c != NULL
            GROUP BY City__c
            ORDER BY City__c
        ]) {
            cities.add((String) ar.get('city'));
        }

        return cities;
    }

    /* -----------------------------------
       2) Get restaurants by filters
    ----------------------------------- */
    @AuraEnabled(cacheable=true)
    public static List<Restaurant__c> getRestaurants(
        String city,
        Boolean isVeg,
        Boolean isTop
    ) {
        String baseQuery =
            'SELECT Id, Name, City__c, Location__c, Rating__c, ' +
            'Is_Veg__c, Is_Top_Collection__c, Collection_Label__c, Image_URL__c ' +
            'FROM Restaurant__c WHERE City__c = :city';

        if (isVeg != null) {
            baseQuery += ' AND Is_Veg__c = :isVeg';
        }

        if (isTop != null) {
            baseQuery += ' AND Is_Top_Collection__c = :isTop';
        }

        baseQuery += ' ORDER BY Rating__c DESC';

        return Database.query(baseQuery);
    }

    /* -----------------------------------
       3) Get menu items for a restaurant
    ----------------------------------- */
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
    @AuraEnabled(cacheable=true)
    public static List<String> getTopCollections(String city) {

    List<String> labels = new List<String>();

        for (AggregateResult ar : [
        SELECT Collection_Label__c label
        FROM Restaurant__c
        WHERE City__c = :city
          AND Is_Top_Collection__c = TRUE
          AND Collection_Label__c != NULL
        GROUP BY Collection_Label__c
        ORDER BY Collection_Label__c
        ]) {
        labels.add((String) ar.get('label'));
    }
    return labels;
    }

}

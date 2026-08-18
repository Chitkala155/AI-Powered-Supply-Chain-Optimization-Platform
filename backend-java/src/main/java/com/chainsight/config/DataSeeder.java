package com.chainsight.config;

import com.chainsight.model.*;
import com.chainsight.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final SupplierRepository supplierRepository;
    private final DistributorRepository distributorRepository;
    private final RetailerRepository retailerRepository;
    private final TruckOwnerRepository truckOwnerRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final OrderRepository orderRepository;
    private final TruckRepository truckRepository;
    private final UserReputationRepository userReputationRepository;

    public DataSeeder(UserRepository userRepository,
                      SupplierRepository supplierRepository,
                      DistributorRepository distributorRepository,
                      RetailerRepository retailerRepository,
                      TruckOwnerRepository truckOwnerRepository,
                      ProductRepository productRepository,
                      InventoryRepository inventoryRepository,
                      OrderRepository orderRepository,
                      TruckRepository truckRepository,
                      UserReputationRepository userReputationRepository) {
        this.userRepository = userRepository;
        this.supplierRepository = supplierRepository;
        this.distributorRepository = distributorRepository;
        this.retailerRepository = retailerRepository;
        this.truckOwnerRepository = truckOwnerRepository;
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
        this.orderRepository = orderRepository;
        this.truckRepository = truckRepository;
        this.userReputationRepository = userReputationRepository;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            System.out.println("🌱 Seeding Demo Users...");

            // 1. Supplier User
            User supUser = new User();
            supUser.setEmail("supplier@chainsight.com");
            supUser.setPassword("password");
            supUser.setFullName("Seeded Supplier");
            supUser.setRole("SUPPLIER");
            supUser = userRepository.save(supUser);

            Supplier supplier = new Supplier();
            supplier.setUser(supUser);
            supplier.setCompanyName("Seeded Supplier Enterprises");
            supplier.setCity("Mumbai");
            supplier.setState("Maharashtra");
            supplier.setGstNumber("GST27SUPP1234F1Z");
            supplierRepository.save(supplier);

            UserReputation supRep = new UserReputation(supUser);
            supRep.setScore(new BigDecimal("9.8"));
            supRep.setTotalDeliveries(24);
            userReputationRepository.save(supRep);

            // 2. Distributor User
            User distUser = new User();
            distUser.setEmail("distributor@chainsight.com");
            distUser.setPassword("password");
            distUser.setFullName("Seeded Distributor");
            distUser.setRole("DISTRIBUTOR");
            distUser = userRepository.save(distUser);

            Distributor distributor = new Distributor();
            distributor.setUser(distUser);
            distributor.setCompanyName("Seeded Distributor Logistics Hub");
            distributor.setCity("Delhi");
            distributor.setState("Delhi");
            distributorRepository.save(distributor);

            UserReputation distRep = new UserReputation(distUser);
            distRep.setScore(new BigDecimal("9.5"));
            distRep.setTotalDeliveries(18);
            userReputationRepository.save(distRep);

            // 3. Retailer User
            User retUser = new User();
            retUser.setEmail("retailer@chainsight.com");
            retUser.setPassword("password");
            retUser.setFullName("Seeded Retailer");
            retUser.setRole("RETAILER");
            retUser = userRepository.save(retUser);

            Retailer retailer = new Retailer();
            retailer.setUser(retUser);
            retailer.setShopName("Seeded Retail Shop");
            retailer.setCity("Jaipur");
            retailer.setState("Rajasthan");
            retailerRepository.save(retailer);

            UserReputation retRep = new UserReputation(retUser);
            retRep.setScore(new BigDecimal("10.0"));
            retRep.setTotalDeliveries(5);
            userReputationRepository.save(retRep);

            // 4. Truck Owner User
            User transUser = new User();
            transUser.setEmail("transporter@chainsight.com");
            transUser.setPassword("password");
            transUser.setFullName("Seeded Transporter");
            transUser.setRole("TRUCK_OWNER");
            transUser = userRepository.save(transUser);

            TruckOwner truckOwner = new TruckOwner();
            truckOwner.setUser(transUser);
            truckOwner.setCompanyName("Fast Cargo Fleet Management");
            truckOwner.setCity("Ahmedabad");
            truckOwner.setState("Gujarat");
            truckOwner = truckOwnerRepository.save(truckOwner);

            UserReputation transRep = new UserReputation(transUser);
            transRep.setScore(new BigDecimal("9.2"));
            transRep.setStakeBalance(new BigDecimal("5.0"));
            transRep.setTotalDeliveries(42);
            userReputationRepository.save(transRep);

            // 5. Seed Trucks
            Truck t1 = new Truck();
            t1.setOwner(truckOwner);
            t1.setTruckNumber("MH-12-AB-1234");
            t1.setCapacityTons(new BigDecimal("15.0"));
            t1.setAvailableCapacityTons(new BigDecimal("15.0"));
            t1.setAvailabilityStatus("AVAILABLE");
            t1.setCurrentCity("Mumbai");
            t1.setRoute("Mumbai → Delhi → Jaipur");
            truckRepository.save(t1);

            Truck t2 = new Truck();
            t2.setOwner(truckOwner);
            t2.setTruckNumber("DL-01-XY-5678");
            t2.setCapacityTons(new BigDecimal("8.0"));
            t2.setAvailableCapacityTons(new BigDecimal("8.0"));
            t2.setAvailabilityStatus("AVAILABLE");
            t2.setCurrentCity("Delhi");
            t2.setRoute("Delhi → Ahmedabad");
            truckRepository.save(t2);

            System.out.println("✅ Seeding Demo Products...");
            Product p1 = new Product();
            p1.setSupplier(supplier);
            p1.setProductName("Raw Material A");
            p1.setCategory("Raw Material");
            p1.setUnitPrice(new BigDecimal("45.00"));
            p1.setUnit("kg");
            p1 = productRepository.save(p1);

            Product p2 = new Product();
            p2.setSupplier(supplier);
            p2.setProductName("Finished Good B");
            p2.setCategory("Finished Goods");
            p2.setUnitPrice(new BigDecimal("125.50"));
            p2.setUnit("pcs");
            p2 = productRepository.save(p2);

            Product p3 = new Product();
            p3.setSupplier(supplier);
            p3.setProductName("Component C");
            p3.setCategory("Components");
            p3.setUnitPrice(new BigDecimal("22.75"));
            p3.setUnit("pcs");
            p3 = productRepository.save(p3);

            Product p4 = new Product();
            p4.setSupplier(supplier);
            p4.setProductName("Packaging D");
            p4.setCategory("Packaging");
            p4.setUnitPrice(new BigDecimal("3.20"));
            p4.setUnit("pcs");
            p4 = productRepository.save(p4);

            Product p5 = new Product();
            p5.setSupplier(supplier);
            p5.setProductName("Sub-assembly E");
            p5.setCategory("Sub-assemblies");
            p5.setUnitPrice(new BigDecimal("89.00"));
            p5.setUnit("pcs");
            p5 = productRepository.save(p5);

            System.out.println("✅ Seeding Inventory Records...");
            // Supplier Inventory
            createInv("SUPPLIER", supUser.getUserId(), p1, 1200, 200, 100);
            createInv("SUPPLIER", supUser.getUserId(), p2, 800, 100, 50);
            createInv("SUPPLIER", supUser.getUserId(), p3, 2500, 500, 200);
            createInv("SUPPLIER", supUser.getUserId(), p4, 8000, 1000, 500);
            createInv("SUPPLIER", supUser.getUserId(), p5, 300, 50, 20);

            // Distributor Inventory
            createInv("DISTRIBUTOR", distUser.getUserId(), p1, 420, 150, 60);
            createInv("DISTRIBUTOR", distUser.getUserId(), p2, 220, 80, 40);
            createInv("DISTRIBUTOR", distUser.getUserId(), p3, 85, 100, 50);
            createInv("DISTRIBUTOR", distUser.getUserId(), p4, 1800, 500, 200);
            createInv("DISTRIBUTOR", distUser.getUserId(), p5, 30, 40, 20);

            // Retailer Inventory
            createInv("RETAILER", retUser.getUserId(), p2, 50, 20, 10);
            createInv("RETAILER", retUser.getUserId(), p5, 8, 10, 5);

            System.out.println("✅ Seeding Demo Orders...");
            // Seed a completed order
            Order o1 = new Order();
            o1.setSupplier(supplier);
            o1.setDistributor(distributor);
            o1.setOrderStatus("DELIVERED");
            o1.setWeightTons(new BigDecimal("5.2"));
            o1.setAssignedTruck(t1);
            
            OrderItem item1 = new OrderItem();
            item1.setOrder(o1);
            item1.setProduct(p1);
            item1.setQuantity(200);
            item1.setPrice(p1.getUnitPrice());
            
            o1.setItems(List.of(item1));
            orderRepository.save(o1);

            // Seed an approved/pending dispatch order
            Order o2 = new Order();
            o2.setDistributor(distributor);
            o2.setRetailer(retailer);
            o2.setOrderStatus("APPROVED");
            o2.setWeightTons(new BigDecimal("1.8"));
            o2.setTargetTransporter(truckOwner);

            OrderItem item2 = new OrderItem();
            item2.setOrder(o2);
            item2.setProduct(p2);
            item2.setQuantity(40);
            item2.setPrice(p2.getUnitPrice());

            o2.setItems(List.of(item2));
            orderRepository.save(o2);

            System.out.println("🌱 Seed data populated successfully.");
        }
    }

    private void createInv(String role, Long ownerUserId, Product p, int qty, int rop, int ss) {
        Inventory inv = new Inventory();
        inv.setOwnerType(role);
        inv.setOwnerId(ownerUserId);
        inv.setProduct(p);
        inv.setQuantity(qty);
        inv.setReorderPoint(rop);
        inv.setSafetyStock(ss);
        inventoryRepository.save(inv);
    }
}

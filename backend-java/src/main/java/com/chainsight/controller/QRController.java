package com.chainsight.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/qr")
public class QRController {

    private final List<Map<String, Object>> recentScans = new ArrayList<>();

    public QRController() {
        // Seed some initial recent scans
        Map<String, Object> scan1 = new HashMap<>();
        scan1.put("code", "SHP-2241");
        scan1.put("product", "Organic Wheat");
        scan1.put("location", "Mumbai Port");
        scan1.put("scannedAt", System.currentTimeMillis() - 3600000);
        recentScans.add(scan1);

        Map<String, Object> scan2 = new HashMap<>();
        scan2.put("code", "SHP-2235");
        scan2.put("product", "Industrial Steel");
        scan2.put("location", "Delhi Warehouse");
        scan2.put("scannedAt", System.currentTimeMillis() - 7200000);
        recentScans.add(scan2);

        Map<String, Object> scan3 = new HashMap<>();
        scan3.put("code", "SHP-2225");
        scan3.put("product", "Sanitizer Bulk");
        scan3.put("location", "Chennai Hub");
        scan3.put("scannedAt", System.currentTimeMillis() - 14400000);
        recentScans.add(scan3);
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getRecentScans() {
        Map<String, Object> response = new HashMap<>();
        response.put("recentScans", recentScans);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{code}")
    public ResponseEntity<?> getQRDetails(@PathVariable String code) {
        String cleanCode = code.toUpperCase().trim();
        Map<String, Object> details = new HashMap<>();

        if ("SHP-2241".equals(cleanCode)) {
            details.put("orderId", "2241");
            details.put("product", "Organic Wheat");
            details.put("status", "In Transit");
            details.put("recipient", "Venkatesh Retail");
            details.put("weight", "12 T");
        } else if ("SHP-2235".equals(cleanCode)) {
            details.put("orderId", "2235");
            details.put("product", "Industrial Steel");
            details.put("status", "Delivered");
            details.put("recipient", "Sharma Logistics Hub");
            details.put("weight", "45 T");
        } else if ("SHP-2225".equals(cleanCode)) {
            details.put("orderId", "2225");
            details.put("product", "Sanitizer Bulk");
            details.put("status", "Pending");
            details.put("recipient", "Apollo Pharmacy Store");
            details.put("weight", "3 T");
        } else {
            return ResponseEntity.notFound().build();
        }

        // Add this request to recent scans list to simulate scans in real-time
        boolean exists = recentScans.stream().anyMatch(s -> s.get("code").equals(cleanCode));
        if (!exists) {
            Map<String, Object> newScan = new HashMap<>();
            newScan.put("code", cleanCode);
            newScan.put("product", details.get("product"));
            newScan.put("location", "Gateway Hub");
            newScan.put("scannedAt", System.currentTimeMillis());
            recentScans.add(0, newScan);
        }

        return ResponseEntity.ok(details);
    }
}

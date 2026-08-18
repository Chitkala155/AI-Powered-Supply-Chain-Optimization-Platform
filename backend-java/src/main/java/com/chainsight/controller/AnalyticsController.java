package com.chainsight.controller;

import org.springframework.web.bind.annotation.*;
import com.chainsight.repository.OrderRepository;
import com.chainsight.model.Order;
import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    private final OrderRepository orderRepository;
    private final com.chainsight.service.BlockchainService blockchainService;
    private final com.chainsight.service.AnalyticsService analyticsService;

    public AnalyticsController(OrderRepository orderRepository, 
                               com.chainsight.service.BlockchainService blockchainService,
                               com.chainsight.service.AnalyticsService analyticsService) {
        this.orderRepository = orderRepository;
        this.blockchainService = blockchainService;
        this.analyticsService = analyticsService;
    }

    @GetMapping("/blockchain")
    public Map<String, Object> getBlockchainData() {
        List<com.chainsight.model.BlockchainEvent> events = blockchainService.getAllEvents();
        return Map.of(
            "contractAddress", "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
            "chainId", 1337,
            "totalEvents", events.size(),
            "events", events
        );
    }

    @GetMapping("/bottleneck")
    public Map<String, Object> getBottleneckAnalysis() {
        return analyticsService.calculateBottlenecks();
    }

    @GetMapping("/forecast")
    public Map<String, Object> getForecast() {
        Map<String, Object> res = new HashMap<>();
        res.put("algorithm", "XGBoost + ARIMA Ensemble");
        res.put("overallConfidence", 0.942);
        
        List<Map<String, Object>> historical = new ArrayList<>();
        historical.add(createHistoricalPoint("Aug 2025", 1420, null, null, null));
        historical.add(createHistoricalPoint("Sep 2025", 1580, null, null, null));
        historical.add(createHistoricalPoint("Oct 2025", 1610, null, null, null));
        historical.add(createHistoricalPoint("Nov 2025", 1490, null, null, null));
        historical.add(createHistoricalPoint("Dec 2025", 1750, null, null, null));
        historical.add(createHistoricalPoint("Jan 2026", 1820, null, null, null));
        
        historical.add(createHistoricalPoint("Feb 2026 (F)", null, 1910, 2100, 1720));
        historical.add(createHistoricalPoint("Mar 2026 (F)", null, 1980, 2180, 1780));
        historical.add(createHistoricalPoint("Apr 2026 (F)", null, 2040, 2240, 1840));
        historical.add(createHistoricalPoint("May 2026 (F)", null, 2110, 2320, 1900));
        historical.add(createHistoricalPoint("Jun 2026 (F)", null, 2200, 2420, 1980));
        res.put("historical", historical);

        List<Map<String, Object>> products = List.of(
            Map.of("sku", "A100", "name", "Raw Material A", "forecastUnits", 1450, "confidence", 0.92, "trend", "up"),
            Map.of("sku", "B200", "name", "Finished Good B", "forecastUnits", 750, "confidence", 0.88, "trend", "down"),
            Map.of("sku", "C310", "name", "Component C", "forecastUnits", 900, "confidence", 0.95, "trend", "up"),
            Map.of("sku", "D450", "name", "Packaging D", "forecastUnits", 6200, "confidence", 0.91, "trend", "up"),
            Map.of("sku", "E501", "name", "Sub-assembly E", "forecastUnits", 350, "confidence", 0.86, "trend", "flat")
        );
        res.put("products", products);

        return res;
    }

    private Map<String, Object> createHistoricalPoint(String period, Integer sales, Integer forecast, Integer upper, Integer lower) {
        Map<String, Object> point = new HashMap<>();
        point.put("period", period);
        point.put("sales", sales);
        point.put("forecast", forecast);
        point.put("upper", upper);
        point.put("lower", lower);
        return point;
    }


    private Map<String, Object> createStage(String id, String name, double avg, double delay, int throughput, String status) {
        Map<String, Object> s = new HashMap<>();
        s.put("id", id);
        s.put("stage", name);
        s.put("avgProcessingHrs", avg);
        s.put("delayRate", delay);
        s.put("throughput", throughput);
        s.put("status", status);
        s.put("score", (int)(delay * 50 + (100 - throughput) * 0.5));
        return s;
    }
}

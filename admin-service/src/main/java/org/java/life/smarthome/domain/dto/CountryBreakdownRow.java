package org.java.life.smarthome.domain.dto;

public record CountryBreakdownRow(
    String country,
    long events,
    long clicks
) {}

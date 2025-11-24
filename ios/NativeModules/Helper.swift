//
//  Helper.swift
//  AriesMobile
//
//  Created by Daniel Jung on 2023/07/22.
//

import Foundation

enum ConversionError: Error {
  case invalidType
  case notFound
}

class Helper {
  static func dateFromOptions(_ options: NSDictionary, key: String, withDefault: Date = Date()) -> Date {
    guard let dateString = options.value(forKey: key) else {
      return withDefault
    }
    
    guard let date = Helper.parseISO8601DateFromString(dateString as! String) else {
      fatalError("Cannot parse date from the given string")
    }
    
    return date
  }

  static func parseISO8601DateFromString(_ date: String) -> Date? {
    let dateFormatter = ISO8601DateFormatter()
    dateFormatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
    
    return dateFormatter.date(from: date)
  }

  static func doubleValueFromOptions(_ options: NSDictionary, key: String, withDefault: Double? = nil) throws -> Double {
    guard let anyValue = options[key] else {
      throw ConversionError.notFound
    }
    
    guard let doubleValue = anyValue as? Double else {
      guard let defaultValue = withDefault else {
        throw ConversionError.invalidType
      }

      return defaultValue
    }

    return doubleValue
  }
  
  static func stringFromOptions(_ options: NSDictionary, key: String, withDefault: String?) throws -> String {
    guard let anyValue = options[key] else {
      throw ConversionError.notFound
    }
    
    guard let stringValue = anyValue as? String else {
      guard let defaultValue = withDefault else {
        throw ConversionError.invalidType
      }

      return defaultValue
    }

    return stringValue
  }
  
  static func boolFromOptions(_ options: NSDictionary, key: String, withDefault: Bool?) throws -> Bool {
    guard let anyValue = options[key] else {
      throw ConversionError.notFound
    }
    
    guard let boolValue = anyValue as? Bool else {
      guard let defaultValue = withDefault else {
        throw ConversionError.invalidType
      }

      return defaultValue
    }

    return boolValue
  }
}

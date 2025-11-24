//
//  WorkoutModule+Utils.swift
//  AriesMobile
//
//  Created by Daniel Jung on 2023/07/20.
//

import Foundation
import HealthKit

extension WorkoutModule {
  static func doubleValueFromOptions(_ options: NSDictionary, key: String, withDefault: Double = -1) -> Double {
    guard let val = options.value(forKey: key) else {
      return withDefault
    }
    
    return val as! Double
  }
  
  static func stringFromOptions(_ options: NSDictionary, key: String, withDefault: String) -> String {
    guard let str = options.value(forKey: key) else {
      return withDefault
    }
    
    return str as! String
  }
  
  static func boolFromOptions(_ options: NSDictionary, key: String, withDefault: Bool) -> Bool {
    guard let val = options.value(forKey: key) else {
      return withDefault
    }
    
    return val as! Bool
  }

  static func activityTypeFromOptions(_ options: NSDictionary) -> HKWorkoutActivityType {
    let typeString =  options.value(forKey: "type") as! String
    
    if (typeString == "running" || typeString == "trail running") {
      return HKWorkoutActivityType.running
    } else if (typeString == "biking" || typeString == "mountain biking") {
      return HKWorkoutActivityType.cycling
    } else if (typeString == "hiking") {
      return HKWorkoutActivityType.hiking
    }

    return HKWorkoutActivityType.walking
  }
  
  static func deviceInfoFromOptions(_ options: NSDictionary) -> HKDevice {
    let name = try? Helper.stringFromOptions(options, key: "name", withDefault: nil)
    let manufacturer = try? Helper.stringFromOptions(options, key: "manufacturer", withDefault: nil)
    let model = try? Helper.stringFromOptions(options, key: "model", withDefault: nil)
    let hardwareVersion = try? Helper.stringFromOptions(options, key: "hardwareVersion", withDefault: nil)
    let firmwareVersion = try? Helper.stringFromOptions(options, key: "firmwareVersion", withDefault: nil)
    let softwareVersion = try? Helper.stringFromOptions(options, key: "softwareVersion", withDefault: nil)
    let localIdentifier = try? Helper.stringFromOptions(options, key: "localIdentifier", withDefault: nil)
    let udiDeviceIdentifier = try? Helper.stringFromOptions(options, key: "udiDeviceIdentifier", withDefault: nil)
    
    return HKDevice(name: name,
                    manufacturer: manufacturer,
                    model: model,
                    hardwareVersion: hardwareVersion,
                    firmwareVersion: firmwareVersion,
                    softwareVersion: softwareVersion,
                    localIdentifier: localIdentifier,
                    udiDeviceIdentifier: udiDeviceIdentifier)
  }
  
  static func quantityTypeFromName(_ type: String) -> HKQuantityType? {
    if (type == "activeEnergyBurned") {
      return HKObjectType.quantityType(forIdentifier: HKQuantityTypeIdentifier.activeEnergyBurned)
    } else if (type == "stepCount") {
      return HKObjectType.quantityType(forIdentifier: HKQuantityTypeIdentifier.stepCount)
    } else if (type == "runningSpeed") {
      if #available(iOS 16, *) {
        return HKObjectType.quantityType(forIdentifier: HKQuantityTypeIdentifier.runningSpeed)
      }
    }
  
    return HKObjectType.quantityType(forIdentifier: HKQuantityTypeIdentifier.distanceWalkingRunning)
  }
  
  static func unitFromOptions(_ options: NSDictionary) -> HKUnit {
    let unitString = options.value(forKey: "unit") as! String
    
    if (unitString == "kCalorie") {
      return HKUnit.kilocalorie()
    } else if (unitString == "count") {
      return HKUnit.count()
    } else if (unitString == "kmPerh") {
      return HKUnit.meterUnit(with: .kilo).unitDivided(by: .hour())
    } else if (unitString == "mPers") {
      return HKUnit.meter().unitDivided(by: .second())
    } else if (unitString == "mPerkm") {
      return HKUnit.meter().unitDivided(by: .meterUnit(with: .kilo))
    }

    return HKUnit.meter()
  }

  static func quantitySampleFromOptions(_ sample: NSDictionary) -> HKQuantitySample {
    guard let quantityType = WorkoutModule.quantityTypeFromName(sample.value(forKey: "sampleType") as! String) else {
        fatalError("*** Unable to create a distance type ***")
    }

    
    let startDate = Helper.dateFromOptions(sample, key: "startDate")
    let endDate = Helper.dateFromOptions(sample, key: "endDate")
    let unit = WorkoutModule.unitFromOptions(sample)
    let doubleValue = WorkoutModule.doubleValueFromOptions(sample, key: "value")
    

    let quantityPerInterval = HKQuantity(unit: unit, doubleValue: doubleValue)
    let quantitySample = HKQuantitySample(type: quantityType,
                                          quantity: quantityPerInterval,
                                          start: startDate,
                                          end: endDate)
    
    return quantitySample
  }
  
  static func locationFromOptions(_ options: NSDictionary) -> CLLocation {
    let longitude = WorkoutModule.doubleValueFromOptions(options, key: "lng")
    let latitude = WorkoutModule.doubleValueFromOptions(options, key: "lat")
    let coord = CLLocationCoordinate2D(latitude: CLLocationDegrees(latitude), longitude: CLLocationDegrees(longitude))
    let horizontalAccuracy = WorkoutModule.doubleValueFromOptions(options, key: "acc")

    let altitude = WorkoutModule.doubleValueFromOptions(options, key: "alt")
    let verticalAccuracy = WorkoutModule.doubleValueFromOptions(options, key: "altAcc")
    let course = WorkoutModule.doubleValueFromOptions(options, key: "heading")
    let speed = WorkoutModule.doubleValueFromOptions(options, key: "speed")
    let timestamp = WorkoutModule.doubleValueFromOptions(options, key: "timestamp")
    let date = Date(timeIntervalSince1970: (timestamp / 1000.0))
 
    return CLLocation(coordinate: coord,
                        altitude: CLLocationDistance(altitude),
              horizontalAccuracy: horizontalAccuracy,
                verticalAccuracy: verticalAccuracy,
                          course: course,
                           speed: speed,
                       timestamp: date)
  }
}

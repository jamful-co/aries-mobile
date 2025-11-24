//
//  WorkoutModule.swift
//  AriesMobile
//
//  Created by Daniel Jung on 2023/07/18.
//

import Foundation
import HealthKit

@objc(WorkoutModule)
class WorkoutModule: RCTEventEmitter {
  private let healthStore = HKHealthStore()
  private var workoutBuilder: HKWorkoutBuilder?
  private var routeBuilder: HKWorkoutRouteBuilder?
  var hasListener: Bool = false
  
  @objc override static func requiresMainQueueSetup() -> Bool {
    return true
  }

  @objc override func supportedEvents() -> [String]! {
    return [
      "HealthStoreUpdated"
    ]
  }
  
  override init() {
    super.init()
    
    self.setupBackgroundObserver()
  }
  
  override func startObserving() {
    hasListener = true
  }
  
  override func stopObserving() {
    hasListener = false
  }
  
  // MARK: - Exported methods to JavaScript
  
  @objc
  public func isWorkingOut(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    resolve(workoutBuilder != nil)
  }
  
  @objc
  public func start(_ config: NSDictionary, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    if (workoutBuilder != nil) {
      workoutBuilder?.discardWorkout()
    }
    
    let startDate = Helper.dateFromOptions(config, key: "startDate")
    let activityType = WorkoutModule.activityTypeFromOptions(config)
    let workoutConfig = HKWorkoutConfiguration()
    workoutConfig.activityType = activityType
    workoutConfig.locationType = .outdoor

    let deviceInfo = WorkoutModule.deviceInfoFromOptions(config.value(forKey: "deviceInfo") as! NSDictionary)

    workoutBuilder = HKWorkoutBuilder(healthStore: healthStore, configuration: workoutConfig, device: deviceInfo)
    
    workoutBuilder?.beginCollection(withStart: startDate) { (success, error) in
      if (!success) {
        reject("Error", error?.localizedDescription ?? "" , nil)
        return
      }
      
      resolve(nil)
    }
  }
  
  @objc public func addMetadata(_ metadata: NSDictionary, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    guard let builder = workoutBuilder else {
      reject("Error", "There is no HKWorkoutBuilder object." , nil)
      return;
    }
    
    // let humidity =  HKQuantity(unit: HKUnit.percent(), doubleValue: WorkoutModule.doubleValueFromOptions(metadata, key: "HKWeatherHumidity") * 100)
    // let temperature =  HKQuantity(unit: HKUnit.degreeCelsius(), doubleValue: WorkoutModule.doubleValueFromOptions(metadata, key: "HKWeatherTemperature"))
    let mets = HKQuantity(unit: HKUnit.kilocalorie().unitDivided(by: HKUnit.gramUnit(with: .kilo).unitMultiplied(by: HKUnit.hour())), doubleValue: WorkoutModule.doubleValueFromOptions(metadata, key: "HKAverageMETs"))
    
    let data = [
      HKMetadataKeyTimeZone: metadata.value(forKey: "HKTimeZone") as! String,
      // HKMetadataKeyWeatherHumidity: humidity,
      // HKMetadataKeyWeatherTemperature: temperature,
      HKMetadataKeyAverageMETs: mets
    ] as [String : Any]
    
    builder.addMetadata(data) { (success, error) in
      if (error != nil) {
        reject("Error", error?.localizedDescription ?? "" , nil)
        return
      }
      
      resolve(nil)
    }    
  }

  @objc
  public func addSamples(_ samples: Array<NSDictionary>, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    guard let builder = workoutBuilder else {
      reject("Error", "There is no HKWorkoutBuilder object." , nil)
      return;
    }

    let quantitySamples = samples.map{ WorkoutModule.quantitySampleFromOptions($0) }

    builder.add(quantitySamples) { (success, error) in
      if (error != nil) {
        reject("Error", error?.localizedDescription ?? "Cannot the given add samples", nil)
        return
      }
      
      resolve(nil)
    }
  }

  @objc
  public func insertRouteData(_ routes: Array<NSDictionary>, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    let locations = routes.map{ WorkoutModule.locationFromOptions($0) }
    if (locations.isEmpty) {
      resolve(nil)
      return
    }
    
    routeBuilder = HKWorkoutRouteBuilder(healthStore: self.healthStore, device: nil)

    routeBuilder?.insertRouteData(locations) { (success, error) in
      if (error != nil) {
        reject("Error", error?.localizedDescription ?? "Cannot the given add samples", nil)
        return
      }

      resolve(nil)
    }
  }
  
  @objc
  public func stop(_ config: NSDictionary, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    guard let wBuilder = workoutBuilder else {
      reject("Error", "There is no HKWorkoutBuilder object." , nil)
      return;
    }

    wBuilder.endCollection(withEnd: Helper.dateFromOptions(config, key: "endDate")) { (success, error) in
      if (!success) {
        reject("Error", "Cannot stop the workout!", nil)
        return
      }
      
      wBuilder.finishWorkout() { (workout, error) in
        if (error != nil) {
          reject("Error", "Cannot stop the workout!", nil)
          return
        }
        
        guard let rBuilder = self.routeBuilder else {
          self.workoutBuilder = nil
          resolve(nil)
          return;
        }
        
        rBuilder.finishRoute(with: workout!, metadata: nil) { (route, error) in
          if (error != nil) {
            reject("Error", error?.localizedDescription ?? "Cannot the given add samples", nil)
            return
          }

          self.workoutBuilder = nil
          self.routeBuilder = nil

          resolve(nil)
        }
      }
    }
  }
  
  @objc
  func setupBackgroundObserver() {
    if (!HKHealthStore.isHealthDataAvailable()) {
      return
    }
    
    let query = HKObserverQuery(sampleType: .workoutType(), predicate: nil) { (query, completionHandler, errorOrNil) in
      if let error = errorOrNil {
        // Properly handle the error.
        return
      }

      if (self.hasListener) {
        self.sendEvent(withName: "HealthStoreUpdated", body: nil)
      }

      completionHandler()
    }
    
    HKHealthStore().execute(query)
    HKHealthStore().enableBackgroundDelivery(for: .workoutType(), frequency: .immediate) { (success, error) in
      if (error != nil) {
        print("[HealthKit] An error happened when setting up background delivery")
        return
      }

      print("[HealthKit] Enabled background delivery of workout changes")
    }
  }
}

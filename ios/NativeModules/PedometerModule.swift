//
//  PedometerModule.swift
//  AriesMobile
//
//  Created by Daniel Jung on 2023/07/13.
//

import Foundation
import React
import CoreMotion

@objc(PedometerModule)
class PedometerModule: RCTEventEmitter {
  private let pedometer = CMPedometer()

  @objc override static func requiresMainQueueSetup() -> Bool {
    return true
  }

  @objc override func supportedEvents() -> [String]! {
    return [
      "onStepsUpdated"
    ]
  }
  
  // MARK: - Exported methods to JavaScript
  
  @objc public func isStepCountingAvailable(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    resolve(CMPedometer.isStepCountingAvailable())
  }

  @objc public func isDistanceAvailable(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    resolve(CMPedometer.isDistanceAvailable())
  }

  @objc public func isFloorCountingAvailable(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    resolve(CMPedometer.isFloorCountingAvailable())
  }

  @objc public func isPaceAvailable(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    resolve(CMPedometer.isPaceAvailable())
  }

  @objc public func isCadenceAvailable(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    resolve(CMPedometer.isCadenceAvailable())
  }

  @objc public func isPedometerEventTrackingAvailable(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    resolve(CMPedometer.isPedometerEventTrackingAvailable())
  }

  @objc public func requestPermission(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    var currentStatus = CMPedometer.authorizationStatus()
    
    if (currentStatus == CMAuthorizationStatus.notDetermined) {
      let now = Date();

      self.pedometer.queryPedometerData(from: now, to: now) { (data, error) in
        if (error != nil) {
          currentStatus = CMAuthorizationStatus.denied;
        } else if (data != nil) {
          currentStatus = CMAuthorizationStatus.authorized;
        }
        
        DispatchQueue.main.async {
          resolve(currentStatus.rawValue)
        }
      }
    } else {
      resolve(currentStatus.rawValue)
    }
  }
  
  @objc public func authorizationStatus(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    resolve(CMPedometer.authorizationStatus().rawValue)
  }
  
  @objc public func startUpdates(_ startDate: String) {
    let fromDate = Helper.parseISO8601DateFromString(startDate) ?? Date()
    
    self.pedometer.startUpdates(from: fromDate) { (data, error) in
      guard let pedometerData = data else {
        return;
      }
      
      DispatchQueue.main.async {
        self.sendEvent(withName: "onStepsUpdated", body: self.convertPedometerDataToDictionary(data: pedometerData))
      }
    }
  }
  
  @objc public func stopUpdates() {
    self.pedometer.stopUpdates();
  }
  
  @objc public func queryPedometerData(_ from: String, to: String, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    guard let fromDate = Helper.parseISO8601DateFromString(from), let toDate = Helper.parseISO8601DateFromString(to) else {
      reject("ERROR", "Cannot query pedometer data", nil)
      return
    }
    
    self.pedometer.queryPedometerData(from: fromDate, to: toDate) { (data, error) in
      guard let pedometerData = data else {
        reject("ERROR", "Cannot query pedometer data", nil)
        return
      }
      
      resolve(self.convertPedometerDataToDictionary(data: pedometerData))
    }
  }
  
  private func convertPedometerDataToDictionary(data: CMPedometerData) -> [String : Any] {
    return [
      "startDate": data.startDate.timeIntervalSince1970,
      "endDate": data.endDate.timeIntervalSince1970,
      "numberOfSteps": data.numberOfSteps,
      "distance": data.distance ?? 0,
      "averageActivePace": data.averageActivePace ?? 0,
      "currentPace": data.currentPace ?? 0,
      "currentCadence": data.currentCadence ?? 0,
      "floorsAscended": data.floorsAscended ?? 0,
      "floorsDescended": data.floorsDescended ?? 0,
    ]
  }
}



// 19　一个函数怎样调用另一个函数
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int gcd2(int m,int n){
    while(n!=0){
        int r=m%n;
        m=n;
        n=r;
    }
    return m;
}
long long lcm2(int m,int n){
    int g=gcd2(m,n);
    return 1LL*(m/g)*n;
}
int main(){
    cout<<gcd2(18,12)<<" "<<lcm2(12,18);
    return 0;
}
